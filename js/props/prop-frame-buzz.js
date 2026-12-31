/* 버즈(1012t1Z5) — 프레임 패널 맨 위의 「Buzz」 절.
   js/props/prop-frame.js 의 _renderAutoPanel 이 버즈 프레임(js/blocks/buzz-mark.js isBuzzFrame)일 때
   머리 바로 뒤에 buzzSectionHTML 을 그리고, 다 그린 뒤 wireBuzzSection 을 부른다.
   ★순환 수입 없음 — 이 파일은 prop-frame.js 를 수입하지 않고 window.showFrameProperties 로 되부른다.

   컨트롤이 하는 일(js/blocks/buzz-frame.js):
     스타일 · 배치 · 다시 뿌리기 · 무늬번호 · ↻ · 흩어짐 · 겹침 · 엇갈림 · 간격 · 너비 · 각도 · 범위 · 방향 = «전부» 다시 놓는다
     개수 +/−  = 흩어짐에서는 새 것만 놓는다(남은 것 불변) · 스택에서는 다시 쌓는다
     깊이      = 표식만 바꾼다(자리 불변)
     배경      = 알약 스타일일 때만 뜨는 묶음(솔리드 · 그라데이션) — 프레임 배경만 바꾼다(자리 · 낱개 불변 · 1013t2 D2)
   어느 것도 프레임 높이를 안 바꾼다 — 넘치면 그 안에서 겹쳐 놓고 개수 줄(#bzf-n-row) title 에 안내를 싣는다.

   히스토리: 단추 · 선택 · 토글 = 값 쓰기 → 다시 놓기 → pushHistory(push-after) → scheduleAutoSave.
             슬라이더 = bindSlider(_helpers.js)가 mousedown 에 앞 표본 · 숫자 칸 change 에 뒤 표본.
   ⌘Z 는 캔버스를 통째로 갈므로 배선은 노드가 아니라 id 로 프레임을 다시 잡는다(F()). */
import { propPanel } from '../globals.js';
import { escHtml, bindSlider, checkHTML, kindSelectRowHTML } from './_helpers.js';
import { layoutGapSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout 간격·너비 슬롯(탑 261125)
import { isBuzzFrame } from '../blocks/buzz-mark.js';
import { BUZZ_STYLES, BUZZ_STYLE_KEYS, BUZZ_COUNT, BUZZ_LIMITS, getBuzz, setBuzz, buzzRows,
         relayoutBuzzFrame, applyBuzzStyle, setBuzzFrameBg, setBuzzCount, refitBuzzFrame, buzzCrowded,
         rescaleBuzzCards, setBuzzProfile, getBuzzProfile } from '../blocks/buzz-frame.js';
/* ★프로필(1017t1l2) — 경계·착지점은 모달 한 표에서 온다(⛔패널이 제 수를 갖지 않는다).
   그리는 자도 모달이다 — 버즈는 «값»만 알고 묶음 전체에 건다(js/blocks/buzz-frame.js setBuzzProfile). */
import { MODAL_PROFILE_SIDES, MODAL_PROFILE_SIZE_LIMIT, modalProfileSize, modalProfileSide, MODAL_PROFILE_GAP_LIMIT, modalProfileGap,
         modalProfileKind } from '../blocks/modal-block.js';
const _fr = (en, ko) => (window.dstdApply?.FAMILY?.frame ? en : ko);   // 우측패널 프레임 몫 영어(켬 = 영어 · 끔 = 옛 한글 그대로 · 부를 때마다 고름 · 미카사 261230 · 표 rp-frame-en-table-mikasa · 낱말 대성 9180b141)

/* ── 조각 — 이웃 패널과 같은 마크업 ───────────────────────────── */
/* title 은 줄(.prop-row) 자체에 단다 — 클래스 없는 감싸는 div 를 만들지 않는다. */
/* rpqa g2#30 — 늘 보이는 슬라이더 걷음 → 표준 슬롯 숫자 한 칸(간격·너비와 같은 꼴 · 숫자 칸 id·범위·키 무변 · 배선 = 아래 lay) */
const _slider = (label, id, key, value, title = '') => {
  const row = layoutSlotNumberHTML({ id: `${id}-number`, label, value, ...BUZZ_LIMITS[key] });
  return title ? row.replace('<div class="prop-row ui-lay-slot-num"', `<div class="prop-row ui-lay-slot-num" title="${escHtml(title)}"`) : row;
};

/* 글자 단추 묶음 — .prop-align-group 은 절 «직속»에 둔다(라벨은 윗줄 .prop-field-label). opts = [[값, 라벨], …] */
const _group = (id, label, opts, cur) => `<span class="prop-field-label">${escHtml(label)}</span>
      <div class="prop-align-group" id="${id}" role="group" aria-label="${escHtml(label)}">${
  opts.map(([v, text]) => `<button class="prop-align-btn${v === cur ? ' active' : ''}" data-val="${escHtml(v)}">${escHtml(text)}</button>`).join('')
}</div>`;

/* 프레임 배경 프리셋(1013t2 D2) — 스타일 표에 frameBgPresets 가 있는 스타일(지금은 알약)에서만 뜬다.
   켜진 단추 = 지금 data-bg 와 «같은 글자»인 프리셋. 사용자가 Background 절에서 다른 색을 고르면 둘 다 꺼진다. */
const BG_PRESET_LABELS = () => (_fr(true, false) ? { solid: 'Solid', gradient: 'Gradient' } : { solid: '솔리드', gradient: '그라데이션' });   // 그릴 때 고름(모듈 상수 흠 0 · 대성 덧 e96d5645)
const _bgPresets = (frame) => BUZZ_STYLES[frame.dataset.buzzStyle]?.frameBgPresets || null;
const _bgGroup = (frame) => {
  const P = _bgPresets(frame);
  if (!P) return '';
  const cur = Object.keys(P).find((k) => P[k] === frame.dataset.bg) || '';
  return _group('bzf-bg', _fr('Background', '배경'), Object.keys(P).map((k) => [k, BG_PRESET_LABELS()[k] || k]), cur);
};

const SQUEEZE_TEXT = () => _fr('Too many bubbles for the frame height, so they overlap. Increase the height or lower the count.', '말풍선이 프레임 높이보다 많아 겹쳐 놓았습니다. 높이를 키우거나 개수를 줄이세요.');   // 그릴 때 고름

/* U403 F5(지디 261227) — dstd 프레임 묶음 깃발(FAMILY.frame) 켬 = 문서(section-component-39@main) 줄마다 제 감싸개(id = <rid>-row · data-bzf-row = rid)
   → 다리가 줄째 Card / Motion / Profile 머리 아래에 놓는다. 깃발 끔 = 감싸개 0 = 옛 바이트. 빈 줄('')은 감싸지 않는다. */
const _dstdOn = () => !!(typeof window !== 'undefined' && window.dstdApply?.FAMILY?.frame);
const _wrap = (on, rid, html) => (on && html ? `<div id="${rid}-row" data-bzf-row="${rid}" style="display:contents">${html}</div>` : html);

/* ── 프로필 묶음(1017t1l2 · 현빈 1018t1-l2a/b/c) ──────────────────────
   현빈의 말씀은 「버즈블럭」 단위라 여기서는 ★묶음 전체에 건다 — 낱개마다 다르게 하는 길은
   그 카드를 골랐을 때 뜨는 모달 패널의 Profile 절이다(js/props/prop-modal.js).
   ★값의 진실은 «낱개의 dataset» 한 자리다 — 프레임에 data-buzz-profile* 을 따로 두면 모델이 두 벌이 된다.
   ★없는 칸 — 꼴(원형/네모/둥근네모) · 이모지 크기 갈래는 ★현빈 미결(시안 ②)이라 ⛔안 지어냈다.
   ★말풍선 높이차(시안 ④)도 미결이라 ★그대로 둔다 — «오버레이» 스위치를 ④의 답으로 읽지 마라(l2c 별건). */
const PROFILE_HINT = () => _fr('Pick one card to set it individually in the Modal panel.', '카드를 하나 골라 모달 패널에서 낱개마다 다르게 할 수도 있습니다.');
/** 묶음의 «첫 낱개» — 지금 값을 보여 줄 한 사람(모델은 낱개마다라 갈라져 있을 수 있다). */
const _pfHead = (frame) => buzzRows(frame)[0]?.querySelector(':scope > .modal-block') || null;
function _profileRows(frame, on = false) {
  const head = _pfHead(frame);
  const kind = head ? modalProfileKind(head) : null;
  const side = head ? modalProfileSide(head) : MODAL_PROFILE_SIDES[0];
  const size = head ? modalProfileSize(head) : MODAL_PROFILE_SIZE_LIMIT.min;
  /* 낱개 dataset 에 손을 직접 넣지 않는다 — 버즈의 창구를 쓴다(값을 읽는 자리가 두 벌이 안 되게). */
  const emoji = getBuzzProfile(frame, 'profileEmoji') || '';
  const overlay = getBuzzProfile(frame, 'profileOverlay') === '1';
  const L = MODAL_PROFILE_SIZE_LIMIT;
  const G = MODAL_PROFILE_GAP_LIMIT;
  const gap = head ? modalProfileGap(head) : G.min;
  /* ★t5-01 — 켬/끔이 맨 위. 켜면 사진·이모지 «전에» 체크무늬 원 자리가 카드마다 먼저 보인다(현빈 원문).
     켜짐 = 지금 프로필이 무엇이든 있다(kind) — 끄면 「프로필 제거」와 같은 끝(사진·이모지·켬 표식 모두). */
  const W = (rid, html) => _wrap(on, rid, html);
  return `${W('bzf-pf-on', `<span class="prop-field-label" title="${escHtml(PROFILE_HINT())}">${_fr('Profile', '프로필')}</span>
      <div class="prop-row" title="${_fr('When on, each card first shows a checker circle — adding an image or emoji fills it', '켜면 카드마다 체크무늬 원 자리가 먼저 보입니다 — 이미지·이모지를 넣으면 그 원이 채워집니다')}">
        ${checkHTML({ id: 'bzf-pf-on', label: _fr('Show profile', '프로필 켜기'), checked: kind })}
      </div>`)}
      ${W('bzf-pf-img', `<div class="prop-row">
        <button class="prop-action-btn secondary" id="bzf-pf-img" style="flex:1">${_fr('Choose image', '이미지 선택')}</button>
        <input type="file" id="bzf-pf-file" accept="image/*" style="display:none">
      </div>`)}
      ${W('bzf-pf-emoji', `<div class="prop-row">
        <span class="prop-label">${_fr('Emoji', '이모지')}</span>
        <input type="text" class="prop-input" id="bzf-pf-emoji" maxlength="8" style="flex:1;min-width:0"
               value="${escHtml(emoji)}" placeholder="${_fr('e.g. 😊', '예: 😊')}" aria-label="${_fr('Profile emoji', '프로필 이모지')}">
      </div>`)}
      ${kind ? `${W('bzf-pf-side', _group('bzf-pf-side', _fr('Side', '프로필 자리'), [['left', _fr('Left', '왼쪽')], ['right', _fr('Right', '오른쪽')]], side))}
      ${W('bzf-pfsize-slider', `<div class="prop-row" title="${_fr('Moves separately from the body text', '본문 글자와 따로 움직인다(현빈 l2c 「프로필 크기만 키울 수 있도록」)')}">
        <span class="prop-label">${_fr('Profile size', '프로필 크기')}</span>
        <input type="range" class="prop-slider" id="bzf-pfsize-slider" min="${L.min}" max="${L.max}" step="${L.step}" value="${size}">
        <input type="number" class="prop-number" id="bzf-pfsize-number" min="${L.min}" max="${L.max}" value="${size}">
      </div>`)}
      ${W('bzf-pfgap-slider', `<div class="prop-row" title="${_fr('Space between profile and text — can go down to 0', '프로필과 글 사이(현빈 t5-03) — 0 까지 붙일 수 있다')}">
        <span class="prop-label">${_fr('Profile gap', '프로필 간격')}</span>
        <input type="range" class="prop-slider" id="bzf-pfgap-slider" min="${G.min}" max="${G.max}" step="${G.step}" value="${gap}">
        <input type="number" class="prop-number" id="bzf-pfgap-number" min="${G.min}" max="${G.max}" value="${gap}">
      </div>`)}
      ${W('bzf-pf-overlay', `<div class="prop-row" title="${_fr('Keeps the card height — a larger profile spills over the top and bottom', '켜면 카드 높이를 안 늘린다 — 커지면 배경 위아래로 넘쳐 걸친다(현빈 l2c)')}">
        ${checkHTML({ id: 'bzf-pf-overlay', label: _fr('Overlay', '오버레이'), checked: overlay })}
      </div>`)}
      ${W('bzf-pf-clear', `<div class="prop-row">
        <button class="prop-action-btn danger" id="bzf-pf-clear" style="flex:1">${_fr('Remove profile', '프로필 제거')}</button>
      </div>`)}` : ''}`;
}

/** #372 — 버즈 Style 고르개 = Component kind 절 맨 앞 한 줄(prop-frame.js sec('kind') · 8910 kindRow) · 옛 자리(Buzz 절 몸통) 0 · id·옵션·배선(wireBuzzSection $('bzf-style'))·저장 키 무변. 버즈 아니면 ''. */
export function buzzKindRowHTML(frame) {
  if (!isBuzzFrame(frame)) return '';
  const style = frame.dataset.buzzStyle || '';
  return kindSelectRowHTML({ selectId: 'bzf-style', label: 'Style', value: BUZZ_STYLE_KEYS.includes(style) ? style : '',   // #364 공용 kind 줄 · 8910 39 영어
    options: [...(BUZZ_STYLE_KEYS.includes(style) ? [] : [['', 'Custom']]), ...BUZZ_STYLE_KEYS.map((k) => [k, escHtml(BUZZ_STYLES[k].label)])] });
}

/** Buzz 절 «몸통» 마크업. 버즈 프레임이 아니면 ''. */
export function buzzSectionHTML(frame) {
  if (!isBuzzFrame(frame)) return '';
  const style = frame.dataset.buzzStyle || '';
  const layout = getBuzz(frame, 'layout');
  const n = buzzRows(frame).length;
  const squeezed = buzzCrowded(frame);
  const on = _dstdOn();
  const W = (rid, html) => _wrap(on, rid, html);
  /* ★U3 — 절 껍데기·제목(Buzz)은 틀이 그린다(prop-frame.js sec('special', …, { title: 'Buzz' })). 여기는 몸통만 — #bzf-section 은 다시 그리기(outerHTML) 자리. */
  /* data-own=special:Buzz — 버즈 묶음의 너비·배경·크기는 «버즈 카드들»의 것이지 프레임의 Size/Fill 이 아니다 */
  return `<div id="bzf-section" data-own="special:Buzz">
      ${W('bzf-bg', _bgGroup(frame))}
      <div class="prop-row" id="bzf-n-row" title="${squeezed ? SQUEEZE_TEXT() : ''}">   <!-- 겹침 안내 = 개수 줄 title(옛 prop-hint #bzf-squeeze · B10 · 0.9.14 std2) -->
        <span class="prop-label">${_fr('Count', '개수')}</span>
        <button class="prop-count-btn" id="bzf-n-minus" aria-label="${_fr('Decrease count', '개수 줄이기')}"${n <= BUZZ_COUNT[0] ? ' disabled' : ''}>−</button>
        <span class="prop-count-val" id="bzf-n-count">${n}</span>
        <button class="prop-count-btn" id="bzf-n-plus" aria-label="${_fr('Increase count', '개수 늘리기')}"${n >= BUZZ_COUNT[1] ? ' disabled' : ''}>+</button>
      </div>
      ${W('bzf-scale-number', _slider(_fr('Scale', '카드 크기'), 'bzf-scale', 'scale', getBuzz(frame, 'scale'), _fr('Includes text size — scales the whole card up or down', '글자크기 포함 — 카드 전체를 비율로 키우거나 줄입니다(1017t1l1)')))}
      ${W('bzf-layout', _group('bzf-layout', _fr('Layout', '배치'), [['scatter', _fr('Scatter', '흩어짐')], ['stack', _fr('Stack', '스택')]], layout))}
      ${W('bzf-reroll', `<div class="prop-row">
        <button class="prop-action-btn" id="bzf-reroll" title="Re-scatter all positions (manual ones too) — text and style stay">🎲 Reroll</button>
      </div>`)}
      ${W('bzf-seed', `<div class="prop-row">
        <span class="prop-label">${_fr('Pattern', '무늬번호')}</span>
        <input type="number" class="prop-number" id="bzf-seed" style="flex:1;min-width:0"
               value="${getBuzz(frame, 'seed')}" aria-label="${_fr('Pattern', '무늬번호')}">
        <button class="prop-icon-btn" id="bzf-redraw"
                title="${_fr('Redraw with the same pattern', '같은 번호로 다시 그리기')}" aria-label="${_fr('Redraw', '다시 그리기')}">↻</button>
      </div>`)}
      ${layout === 'stack'
        ? W('bzf-offset-number', _slider(_fr('Offset', '엇갈림'), 'bzf-offset', 'offset', getBuzz(frame, 'offset'))) + W('bzf-gap-number', layoutGapSlotHTML({ id: 'bzf-gap-number', label: _fr('Gap', '간격'), value: getBuzz(frame, 'gap'), min: BUZZ_LIMITS.gap.min, max: BUZZ_LIMITS.gap.max }))   /* 표준 Layout 간격 슬롯(탑 261125 · 슬라이더 걷음 · id·키·범위 무변) */
        : W('bzf-spread-number', _slider(_fr('Spread', '흩어짐'), 'bzf-spread', 'spread', getBuzz(frame, 'spread'))) + W('bzf-overlap', `<div class="prop-row">
        ${checkHTML({ id: 'bzf-overlap', label: _fr('Overlap', '겹침'), checked: getBuzz(frame, 'overlap') === 1 })}
      </div>`)}
      ${W('bzf-width-number', layoutSlotNumberHTML({ id: 'bzf-width-number', label: _fr('Width', '너비'), value: getBuzz(frame, 'width'), ...BUZZ_LIMITS.width }).replace('<div class="prop-row ui-lay-slot-num"', `<div class="prop-row ui-lay-slot-num" title="${_fr('0 = fit to text length', '0 = 글 길이에 맞춤')}"`))}   <!-- 표준 Layout 슬롯 숫자(탑 261125 · 모드 드롭다운 0 · 0 = 글에 맞춤 그대로) -->
      ${W('bzf-angle-number', _slider(_fr('Angle', '각도'), 'bzf-angle', 'angle', getBuzz(frame, 'angle')))}
      ${W('bzf-range-number', _slider(_fr('Range', '범위'), 'bzf-range', 'range', getBuzz(frame, 'range'), _fr('Random wobble added to the angle (±)', '각도에 더하는 무작위 흔들림(±)')))}
      ${W('bzf-dir', _group('bzf-dir', _fr('Direction', '방향'), [['alt', _fr('Alternate', '번갈아')], ['one', _fr('One way', '한 방향')], ['rand', _fr('Random', '무작위')]], getBuzz(frame, 'dir')))}
      ${W('bzf-depth', _group('bzf-depth', _fr('Depth', '깊이'), [['none', _fr('None', '없음')], ['weak', _fr('Soft', '약하게')], ['strong', _fr('Strong', '강하게')]], getBuzz(frame, 'depth')))}
      ${_profileRows(frame, on)}
    </div>`;
}

/**
 * 사용자가 프레임 크기를 바꾼 직후(패널 높이 칸 · 크기 손잡이를 놓았을 때) — 밖으로 나간 말풍선이 있으면 같은 무늬번호로 안에 다시 놓고,
 * 패널이 그 프레임의 Buzz 절을 보이고 있으면 개수 줄 title 안내도 맞춘다. 히스토리는 안 찍는다 — 부른 쪽의 「크기 변경」 한 칸에 같이 들어간다.
 * 창구를 window 로도 낸다: js/overlay-handles.js(크기 손잡이)가 패널 모듈을 수입하지 않고 부른다.
 */
export function refitBuzzOnResize(frame) {
  if (!isBuzzFrame(frame)) return false;
  const done = refitBuzzFrame(frame);
  const el = propPanel?.querySelector('#bzf-n-row');
  if (el) el.title = buzzCrowded(frame) ? SQUEEZE_TEXT() : '';
  return done;
}
if (typeof window !== 'undefined') window.refitBuzzOnResize = refitBuzzOnResize;

/** Buzz 절 배선. 패널에 절이 그려진 «뒤»에 부른다. */
export function wireBuzzSection(frame) {
  if (!propPanel || !isBuzzFrame(frame) || !propPanel.querySelector('#bzf-section, #bzf-n-row')) return;   // n-row = 다리가 줄을 #bzf-section 밖에 놓은 뒤에도 배선(U403 F5)
  const frameId = frame.id;
  const $ = (id) => propPanel.querySelector('#' + id);
  const F = () => { const f = document.getElementById(frameId); return isBuzzFrame(f) ? f : null; };
  const save = (label) => { window.pushHistory?.(label); window.scheduleAutoSave?.(); };
  const hint = (squeezed) => { const el = $('bzf-n-row'); if (el) el.title = squeezed ? SQUEEZE_TEXT() : ''; };
  /* 다시 놓고 → 안내 갱신 → 선택 손잡이를 새 상자에 맞춘다 */
  const again = (f) => { relayoutBuzzFrame(f); hint(buzzCrowded(f)); window.showFrameHandles?.(f); };
  /* 절만 다시 그린다(배치를 바꾸면 슬라이더 줄이 갈린다) */
  const redraw = (f) => {
    /* U403 F5 — 깃발 켬 = 줄이 다리 손에 흩어져 있다 → 패널째 다시(다리가 새 줄을 같은 자리로 · 배선 = prop-frame.js 가 wireBuzzSection) */
    if (_dstdOn()) { window.showFrameProperties?.(f); return; }
    const old = $('bzf-section');
    if (!old) return;
    old.outerHTML = buzzSectionHTML(f);
    wireBuzzSection(f);
  };
  const group = (id, onPick) => {
    const g = $(id);
    if (!g) return;
    g.addEventListener('click', (e) => {
      const b = e.target.closest('.prop-align-btn');
      const f = F();
      if (!b || !g.contains(b) || !f) return;
      g.querySelectorAll('.prop-align-btn').forEach((x) => x.classList.toggle('active', x === b));
      onPick(f, b.dataset.val);
    });
  };

  $('bzf-style')?.addEventListener('change', (e) => {
    const f = F();
    if (!f || !e.target.value) return;
    applyBuzzStyle(f, e.target.value);
    save('버즈 스타일');
    window.showFrameProperties?.(f);          /* 배경색 칸까지 되읽는다(Buzz 절도 다시 그려진다) */
    window.showFrameHandles?.(f);
  });

  const count = (d) => {
    const f = F();
    if (!f) return;
    const before = buzzRows(f).length;
    const n = setBuzzCount(f, before + d);
    if (n === before) return;
    $('bzf-n-count').textContent = String(n);
    $('bzf-n-minus').disabled = n <= BUZZ_COUNT[0];
    $('bzf-n-plus').disabled = n >= BUZZ_COUNT[1];
    hint(buzzCrowded(f));
    window.showFrameHandles?.(f);
    save('버즈 개수');
  };
  $('bzf-n-minus')?.addEventListener('click', () => count(-1));
  $('bzf-n-plus')?.addEventListener('click', () => count(+1));

  group('bzf-layout', (f, v) => { setBuzz(f, 'layout', v); again(f); save('버즈 배치'); redraw(f); });
  group('bzf-dir', (f, v) => { setBuzz(f, 'dir', v); again(f); save('버즈 방향'); });
  group('bzf-depth', (f, v) => { setBuzz(f, 'depth', v); save('버즈 깊이'); });
  /* 배경 프리셋 — 값 쓰기 → 히스토리 한 칸 → 패널을 통째로 되읽는다(Background 절의 배경색 칸이 같이 바뀐다) */
  group('bzf-bg', (f, v) => {
    const css = _bgPresets(f)?.[v];
    if (!css) return;
    setBuzzFrameBg(f, css);
    save('버즈 배경');
    window.showFrameProperties?.(f);
  });

  /* 무늬번호 — 다시 뿌리기(새 번호) · 번호 직접 입력 · ↻(같은 번호로 다시). 셋 다 전부 다시 놓는다. */
  const seedInput = $('bzf-seed');
  const reseed = (seed, label) => {
    const f = F();
    if (!f) return;
    setBuzz(f, 'seed', seed);
    again(f);
    save(label);
    if (seedInput) seedInput.value = String(getBuzz(f, 'seed'));
  };
  $('bzf-reroll')?.addEventListener('click', () => {
    const s = window.FxSeed?.newSeed?.();
    if (Number.isFinite(s)) reseed(s % 10000 || 1, '버즈 다시 뿌리기');
  });
  seedInput?.addEventListener('change', () => {
    const f = F();
    const v = Number.parseInt(seedInput.value, 10);
    if (!f) return;
    if (!Number.isFinite(v)) { seedInput.value = String(getBuzz(f, 'seed')); return; }
    reseed((Math.abs(v) % 100000) || 1, '버즈 무늬번호');   /* 음수 · 큰 수를 친 대로 두면 32비트로 말려 엉뚱한 수가 보인다 — 1~99999 로 접는다 */
  });
  seedInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') seedInput.blur(); });
  $('bzf-redraw')?.addEventListener('click', () => { const f = F(); if (f) reseed(getBuzz(f, 'seed'), '버즈 다시 그리기'); });

  /* ★1017t1l1 — «카드 크기」는 다른 슬라이더와 달리 ratio(prev→next)가 필요하다. prev 는 덮어쓰기
     «전»에 읽어야 한다(순서를 바꾸면 ratio 가 항상 1이 된다). 다시 놓기(again)는 안 부른다 —
     자리는 그대로, 치수칸만 바뀐다(relayoutBuzzFrame 을 또 돌리면 흩어짐이 다시 뿌려진다). */
  /* 표준 Layout 배선(탑 261125) — input = 그림 · change = 히스토리 한 칸(이 절 단추와 같은 push-after) · 라벨 끌기 */
  const lay = (id, key, label, apply) => wireLayoutSection({ commit: () => save(label), w: { numberId: id, ...BUZZ_LIMITS[key],
    apply: apply || ((v) => { const f = F(); if (!f) return; setBuzz(f, key, v); again(f); }), read: () => { const f = F(); return f ? getBuzz(f, key) : NaN; } } });
  lay('bzf-scale-number', 'scale', '버즈 카드 크기', (v) => {
    const f = F();
    if (!f) return;
    const prev = getBuzz(f, 'scale');
    if (v === prev) return;
    rescaleBuzzCards(f, prev, v);
    setBuzz(f, 'scale', v);
    hint(buzzCrowded(f));
  });
  lay('bzf-spread-number', 'spread', '버즈 흩어짐');
  lay('bzf-offset-number', 'offset', '버즈 엇갈림');
  lay('bzf-gap-number', 'gap', '버즈 간격');
  lay('bzf-width-number', 'width', '버즈 너비');
  lay('bzf-angle-number', 'angle', '버즈 각도');
  lay('bzf-range-number', 'range', '버즈 범위');
  $('bzf-overlap')?.addEventListener('change', (e) => {
    const f = F();
    if (!f) return;
    setBuzz(f, 'overlap', e.target.checked ? 1 : 0);
    again(f);
    save('버즈 겹침');
  });

  /* ── 프로필 묶음 ── 값을 모든 낱개에 쓰고 → 다시 놓고 → 히스토리 한 칸(이 절의 다른 단추·토글과 같은 규약).
     ★프로필이 들고 나면 카드 폭이 변한다 ⇒ again(f) 가 _fitWidths 를 다시 돌린다(이 절의 모든 값 변경과 같은 길). */
  const pfSet = (key, v, label, redrawPanel) => {
    const f = F();
    if (!f) return;
    setBuzzProfile(f, key, v);
    again(f);
    save(label);
    if (redrawPanel) redraw(f);
  };
  $('bzf-pf-img')?.addEventListener('click', () => $('bzf-pf-file')?.click());
  $('bzf-pf-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => { /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — 프로필은 말풍선마다 복사돼 data URL 두어 장이면 렌더러가 죽는다(13MB 2장 V8 OOM). */
      const src = await window.grdAssetSrcFor(F(), ev.target.result);
      if (src) pfSet('profileImg', src, '버즈 프로필 이미지', true);
    };
    reader.readAsDataURL(file);
  });
  const pfEmoji = $('bzf-pf-emoji');
  pfEmoji?.addEventListener('change', () => {
    const f = F();
    if (!f) return;
    const head = _pfHead(f);
    const had = !!(head && modalProfileKind(head));
    const next = String(pfEmoji.value || '').trim();
    setBuzzProfile(f, 'profileEmoji', next);
    again(f);
    save('버즈 프로필 이모지');
    /* «있다 ↔ 없다»가 바뎀 때만 절을 다시 그린다 — 글자만 고쳐 놓고 다시 그리면 칸이 포커스를 잃는다. */
    const head2 = _pfHead(f);
    if (had !== !!(head2 && modalProfileKind(head2))) redraw(f);
  });
  pfEmoji?.addEventListener('keydown', (e) => { if (e.key === 'Enter') pfEmoji.blur(); });
  group('bzf-pf-side', (f, v) => { setBuzzProfile(f, 'profileSide', v); again(f); save('버즈 프로필 자리'); });
  bindSlider($('bzf-pfsize-slider'), $('bzf-pfsize-number'), (v) => {
    const f = F();
    if (!f) return;
    setBuzzProfile(f, 'profileSize', v);
    again(f);
  }, MODAL_PROFILE_SIZE_LIMIT);
  /* ★t5-03ⓐ — 프로필 크기 줄과 같은 꼴(bindSlider 가 이력·자동저장을 쥔다) */
  bindSlider($('bzf-pfgap-slider'), $('bzf-pfgap-number'), (v) => {
    const f = F();
    if (!f) return;
    setBuzzProfile(f, 'profileGap', v);
    again(f);
  }, MODAL_PROFILE_GAP_LIMIT);
  $('bzf-pf-overlay')?.addEventListener('change', (e) => pfSet('profileOverlay', e.target.checked ? '1' : '', '버즈 프로필 오버레이', false));
  /* ★t5-01 켬/끔 — 켬 = 켬 표식만(사진·이모지는 그대로 · 없으면 체크 원) · 끔 = 「프로필 제거」와 같은 끝 */
  $('bzf-pf-on')?.addEventListener('change', (e) => {
    const f = F();
    if (!f) return;
    if (e.target.checked) setBuzzProfile(f, 'profileOn', '1');
    else { setBuzzProfile(f, 'profileImg', ''); setBuzzProfile(f, 'profileEmoji', ''); setBuzzProfile(f, 'profileOn', ''); }
    again(f);
    save(e.target.checked ? '버즈 프로필 켜기' : '버즈 프로필 끄기');
    redraw(f);
  });
  $('bzf-pf-clear')?.addEventListener('click', () => {
    const f = F();
    if (!f) return;
    setBuzzProfile(f, 'profileImg', '');
    setBuzzProfile(f, 'profileEmoji', '');
    setBuzzProfile(f, 'profileOn', '');   // ★t5-01 — 빈 원 자리도 같이
    again(f);
    save('버즈 프로필 제거');
    redraw(f);
  });
}

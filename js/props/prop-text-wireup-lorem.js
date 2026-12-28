/* prop-text-wireup-lorem.js — 텍스트 패널 Content 절 «Lorem 글» 배선(TEXT-LOREM-FILL-01 · 현빈 261121).
 * 글 자리 = ai-text-slots.js 한 정본(findTextSlot) — 래퍼에 쓰지 않는다 · 불릿은 조각마다 li · 라이너는 한 줄 · 보통 글은 문단 사이 빈 줄(<br><br>).
 * 저장 키 = data-lorem 표식 하나(아래 2차 · Lorem 그대로인지) — 글 자체는 평범한 글 그대로(저장·PNG·HTML·Figma). 이력 = push-after(prop-push-after PA-1).
 */
import { findTextSlot, writeTextSlot } from '../ai-text-slots.js';
import { loremPieces, loremText, normLorem, LOREM_MAX } from '../text-lorem.js';
import { posElOf } from '../overlay-float.js';

/** 보통 글 칸에 문단 배열을 쓴다 — 줄바꿈은 <br>(편집기에서 Enter 로 생기는 꼴 · GIF 줄 읽기도 <br> 를 줄로 본다). */
function writePlainParas(el, paras) {
  el.replaceChildren();
  paras.forEach((p, i) => { if (i) el.append(document.createElement('br'), document.createElement('br')); el.append(document.createTextNode(p)); });
  delete el.dataset.isPlaceholder;   // ai-text-slots _clearPlaceholderFlagIfFilled 와 같은 뜻(글이 비지 않았다)
}

/** 그 블럭에 Lorem 글 채우기 — 썼으면 true. seed 는 시험용(안 주면 매번 다른 글). */
export function fillLorem(tb, opts, seed) {
  const slot = findTextSlot(tb);
  if (!slot) return false;
  const o = normLorem(opts);
  if (slot.kind === 'bullet') writeTextSlot(slot, loremPieces(o, seed).join('\n'));
  else if (slot.kind === 'liner') writeTextSlot(slot, loremPieces(o, seed).join(' '));
  else if (o.unit === 'paragraph' && slot.kind === 'plain') writePlainParas(slot.el, loremText(o, seed).split('\n\n'));
  else writeTextSlot(slot, loremText(o, seed).replace(/\n\n/g, ' '));
  return true;
}

/* ═══ t13E-08·09 2차(현빈 확정 261123 · handoff/SPEC-text-height-lorem-vs-typed-261123.md «2차 확정») — Lorem 글은 «높이가 주인», 사용자 글은 «내용이 주인» ═══
   · 상자 높이 = 하한(data-fixed-h = min-height · t13D-10) · 실제 = max(정한 높이, 사용자 글).
   · 높이 정한 상자: 개수 = 슬라이더 0 ~ «지금 높이에 들어가는 최대»(기본 = 최대 = 꽉) · 높이를 바꾸면(아래 변 끌기) Lorem 그대로면 최대를 다시 재고 다시 꽉(window.loremRefit).
   · 높이 auto 상자: 슬라이더 1 ~ LOREM_MAX[단위] · 기본 2 · 상자가 글을 따른다.
   · «Lorem 그대로»= 표식 data-lorem(JSON {u 단위 · l 글 · s 씨앗 · n 개수 · m 최대(auto = null) · h 넣은 글 해시}) — 글이 해시와 같을 때만. 한 글자라도 고치면 표식을 버린다(사용자 글 · 늘어나기만 · 자름 0).
   · 옛 저장본(표식 없음) = 사용자 글(안전 기본값). 표식은 블럭 dataset 이라 저장·열기·⌘Z 가 HTML 과 같이 옮긴다.
   · 같은 씨앗으로 개수만 바꾸면 앞 조각이 같다(text-lorem rng 순서) ⇒ 이분 탐색·다시 채우기가 한 글 안에서 늘고 준다(끄는 동안 글이 뒤섞이지 않음).
   shortcut: 한 단위 조각 하나도 안 들어가는 작은 상자면 낱말로 채운다(m = 0 · 슬라이더 0~0) — 단위를 지키라면 그때 «비움»으로. */
/* ★174 t13E-08 채점 되돌림(지디 261123 · 미카사 실앱 ❌ «래퍼 161 고정인데 채울 때마다 글이 3378px 로 커짐») — 상자 높이가 style.height 로도 굳어 있으면(옛 꼴·다른 길)
   ① 재는 자(_contentH)가 min-height 만 걷어 offsetHeight 가 늘 161 → «30개도 들어감»으로 셈 ② 하한(_cap)은 data-fixed-h 만 봐 그 상자를 «정한 높이»로 못 알아봄.
   ⇒ 잴 때 height·min-height 둘 다 걷고, 하한은 data-fixed-h 없으면 px 로 굳은 style.height 도 «정한 높이»로 본다(시험 tests/dom/text-lorem-regrade R1·R1b). */
const _contentH = (box) => { const mh = box.style.minHeight, hh = box.style.height; box.style.minHeight = ''; box.style.height = ''; const h = box.offsetHeight; box.style.minHeight = mh; box.style.height = hh; return h; };
const _boxOf = (tb) => posElOf(tb) || tb;
const _cap = (tb) => { const b = _boxOf(tb), v = Number(b.dataset.fixedH); if (v > 0) return v; const sh = /^(\d+(?:\.\d+)?)px$/.exec(b.style.height || ''); return sh ? Math.round(Number(sh[1])) : 0; };
function _hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return `${s.length}:${(h >>> 0).toString(36)}`; }   // FNV-1a
const _textOf = (tb) => (findTextSlot(tb)?.el?.textContent ?? '');
/** 표식이 낡았나(글이 해시와 다름 · 깨진 JSON) — 손대지 않고 읽기만. 직렬화(section-serialize.js serializeCleanRoot)가 저장·⌘Z 표본에서 낡은 키를 벗길 때 부른다(356 r3 · 지디 GO). */
export function loremStale(tb) {
  let m = null; try { m = JSON.parse(tb?.dataset?.lorem || 'null'); } catch (_) { m = null; }
  return !m || m.h !== _hash(_textOf(tb));
}
/** Lorem 그대로면 표식 객체 · 아니면 null(그리고 낡은 표식은 버린다). */
export function loremMark(tb) {
  if (!tb?.dataset?.lorem) return null;
  let m = null; try { m = JSON.parse(tb.dataset.lorem); } catch (_) { m = null; }
  if (!m || m.h !== _hash(_textOf(tb))) { delete tb.dataset.lorem; delete tb.dataset.loremBefore; return null; }   // 사용자 글 = 켜기 전 글 사본도 버림(DUMMY-TEXT-RESTORE-PERSIST-01)
  return m;
}
function _write(tb, o, seed, n) {
  if (n <= 0) { const slot = findTextSlot(tb); if (!slot) return false; writeTextSlot(slot, ''); return true; }
  return fillLorem(tb, { ...o, count: n }, seed);
}
/** 높이 cap 에 들어가는 가장 큰 개수(단위 u · 0 = 하나도 안 들어감) — 끝나면 글은 그 개수로 쓰여 있다. */
function _maxFit(tb, o, seed, cap, u = o.unit) {
  const box = _boxOf(tb), fits = (n) => _write(tb, { ...o, unit: u }, seed, n) && _contentH(box) <= cap;
  if (!fits(1)) return 0;
  let lo = 1, hi = LOREM_MAX[u] || 30;
  while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (fits(mid)) lo = mid; else hi = mid - 1; }
  return lo;
}
/** Lorem 넣기 — {unit, lang, seed?, n?} · 높이 정한 상자면 n = min(n ?? 최대, 최대) · auto 면 n(기본 2). 표식을 남기고 {n, m} 을 돌려준다. */
export function applyLorem(tb, opts = {}) {
  const slot = findTextSlot(tb);
  if (!slot) return null;
  const o = normLorem({ unit: opts.unit, lang: opts.lang, count: 2 }), seed = Number.isFinite(opts.seed) ? opts.seed : Math.floor(Math.random() * 2 ** 31);
  const cap = _cap(tb);
  let n, m = null, u = o.unit;
  if (cap) {
    m = _maxFit(tb, o, seed, cap);
    if (m === 0 && u !== 'word') {   // 작은 상자 = 낱말로(위 shortcut)
      /* ★미카사 7판 곁(174 · 261126): 옛 = 표식 n·m 0 → 패널 개수 «0/0» 인데 글은 들어 있음(잘린 낱말 글) · 채울 때마다 씨앗 따라 1/1 ↔ 0/0 번갈음
         ⇒ 실제로 넣은 단위(낱말)와 개수로 적는다(슬라이더 0~낱말 최대 = 낱말 수 · 단위 칸도 낱말로 — wireLoremSection _panelSync) · 알림 한 줄 */
      u = 'word'; m = _maxFit(tb, o, seed, cap, 'word'); n = Math.max(1, m); _write(tb, { ...o, unit: 'word' }, seed, n);
      window.showToast?.('한 문장도 안 들어가는 높이라 낱말로 채웠어요');
    }
    else { n = opts.n == null ? m : Math.max(0, Math.min(m, Math.round(opts.n))); _write(tb, o, seed, n); }
  } else {
    n = Math.max(1, Math.min(LOREM_MAX[u] || 30, Math.round(opts.n ?? 2)));
    _write(tb, o, seed, n);
  }
  tb.dataset.lorem = JSON.stringify({ u, l: o.lang, s: seed, n, m, h: _hash(_textOf(tb)) });   // u = 실제로 넣은 단위(작은 상자 낱말 갈래면 word)
  return { n, m, u };
}
/** 아래 변 끌기(t13D-10 손잡이)가 부른다 — Lorem 그대로면 정한 높이 = want 로 두고 다시 꽉 채운 뒤 true(손잡이는 옛 «내용보다 작게 못 줄임» 셈을 건너뜀) · 사용자 글이면 false. */
export function loremRefit(posEl, want) {
  const tb = posEl?.matches?.('.text-block, .speech-bubble-block, .icon-text-block') ? posEl : posEl?.querySelector?.('.text-block, .speech-bubble-block, .icon-text-block');
  const mk = tb && loremMark(tb);
  if (!mk) return false;
  const box = _boxOf(tb), h = Math.max(20, Math.round(want));
  box.dataset.fixedH = String(h); box.style.minHeight = h + 'px';
  const r = applyLorem(tb, { unit: mk.u, lang: mk.l, seed: mk.s });   // n 없음 = 다시 꽉(현빈 2차 ①)
  _syncPanel(tb, r);
  return true;
}
/* ★189 AUDIT1128-DUMMY-SLIDER-01(현빈 11577 · 0.9.14_t1 «일단 고쳐줘» — 11556 두 줄 안을 대체): Lorem = Typography 절 머리 엔드슬롯 단추 «하나»(# 스타일 번호 옆).
 *   켜기 = 지금 높이만큼 영어 낱말로 꽉(auto 상자는 그 순간 높이를 굳힘 · 174 «높이 지키기» 그대로) · 끄기 = 켜기 전 글로 · 껐다 켜면 새 낱말로 바로.
 *   옛 Content 절 칸(단위·언어·개수 슬라이더·Apply)은 걷음 — 엔진(applyLorem·loremRefit·표식)은 그대로(옛 저장본 표식 · 아래 변 끌기 다시 꽉).
 *   켬 상태 = 표식(loremMark) 그대로인지 — 한 글자라도 고치면 표식이 버려져 꺼짐으로 보인다(사용자 글).
 *   켜기 전 글 = 블럭 dataset data-lorem-before(JSON {html, ph} · DUMMY-TEXT-RESTORE-PERSIST-01 현빈 11752) 하나 — 켤 때(채우기 성공 뒤)만 씀 · 끄면 지움 · 표식이 버려지면(글 침·패널) 같이 버림.
 *     ⌘Z/⇧⌘Z·저장·다시 열기는 DOM 과 같이 옮긴다(옛 세션 메모리 _before 는 걷음 — 메모리가 키보다 앞서 ⌘Z 뒤 틀린 원문 · 356-r1 ④).
 *     ⛔되쓸 땐 sanitizeCanvasHtml — 파일에서 온 값이라 열 때 소독이 data-* 속은 안 본다(356-r1 ①). 옛 저장본(키 없음) = 옛 꼴 빈 글(안내문구). */
function _syncPanel() {}
const _LOREM_ICON = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M2.5 3.5h9M2.5 6h9M2.5 8.5h9M2.5 11h5.5"/></svg>';   // 줄 넷 = 채운 글
export function wireLoremToggle({ tb, propPanel }) {
  /* 12777 R12 — 아이콘텍스트(.itb-text)는 글 자리 명부(ai-text-slots TEXT_SLOT_KINDS · AI 채움 정본) 밖 → Lorem를 못 받음 = 표준 자리([번호 · Lorem · 접기])에 흐림 + 까닭(명부에 넣으면 AI 채움까지 바뀜) */
  const itbOff = !!tb?.classList?.contains('icon-text-block') && !findTextSlot(tb);
  if (!propPanel || (!findTextSlot(tb) && !itbOff) || (tb.classList?.contains('speech-bubble-block') && tb.dataset?.lines !== undefined)) return null;   // 줄 모드 말풍선 = 글 자리 아님(옛 _loremSec 와 같은 거름)
  const head = propPanel.querySelector('.prop-section[data-sec="typography"] > .prop-sec-head');
  if (!head) return null;
  const was = head.querySelector('#txt-lorem-toggle');
  if (was) return was;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'prop-chain-btn'; btn.id = 'txt-lorem-toggle'; btn.dataset.part = 'end-slot';
  btn.setAttribute('aria-label', 'Lorem'); btn.innerHTML = _LOREM_ICON;
  /* 366 T — 접기 토글은 머리 맨 끝(typography_v1.10) · 없으면 appendChild 와 같음
   * U403 A7 — dstd 표준 절(data-std-doc · 묶음 깃발 켬) = 카탈로그 section-typography@main 머리 [Lorem][#][접기] → # 앞 · 끔 = 옛 [#][Lorem][접기] 바이트 */
  const code = head.parentElement?.dataset?.stdDoc && head.querySelector(':scope > #txt-code-fold-toggle');
  head.insertBefore(btn, code || head.querySelector(':scope > [data-fold-for]'));
  if (itbOff) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); btn.style.opacity = 'var(--ui-disabled-opacity)'; btn.style.cursor = 'default'; btn.title = "Icon text can't take Lorem yet"; return btn; }   // 막힘 꼴 = prop-text.js 애니 GIF 단추와 같은 길(새 CSS 0)
  const paint = () => { const on = !!loremMark(tb); btn.classList.toggle('active', on); btn.setAttribute('aria-pressed', String(on)); btn.title = on ? 'Lorem off — back to your text' : 'Lorem on — fill the box height with words'; };
  btn.addEventListener('click', () => {
    if (!tb.isConnected && tb.id) tb = document.getElementById(tb.id) || tb;   // ★⌘Z/⇧⌘Z 가 DOM 을 다시 세웠는데 패널이 그대로면 옛(떨어진) 요소를 만진다 — 살아 있는 같은 id 로
    const slot = findTextSlot(tb);
    if (!slot) return;
    const mk = loremMark(tb);   // ⛔글을 되돌리기 «전»에 읽는다 — 뒤엔 해시가 안 맞아 표식이 버려진다
    if (mk) {   // 끄기
      let prev = null;
      try { prev = JSON.parse(tb.dataset.loremBefore || 'null'); } catch (_) { prev = null; }
      if (prev && typeof prev.html === 'string' && window.sanitizeCanvasHtml) { slot.el.innerHTML = window.sanitizeCanvasHtml(prev.html); if (prev.ph != null) slot.el.dataset.isPlaceholder = String(prev.ph); } else writeTextSlot(slot, '');
      if (mk.a) { const box = _boxOf(tb); delete box.dataset.fixedH; box.style.minHeight = ''; }   // ★켤 때 굳힌 auto(Hug) 상자 = 끄면 auto 로(지디 261201) · 아래 변을 끌어 높이를 정했으면 표식이 다시 써져 a 가 없다 = 고정 그대로
      delete tb.dataset.lorem; delete tb.dataset.loremBefore;
    } else {   // 켜기
      const before = JSON.stringify({ html: slot.el.innerHTML, ph: slot.el.dataset.isPlaceholder ?? null });   // 채우기 «전»에 읽고 · 쓰기는 성공 뒤(356-r1 ⑤ 짝 없는 키 0)
      const seed = Math.floor(Math.random() * 2 ** 31);   // 껐다 켬 = 새 낱말(D4) · 한 번 켤 때는 재 보기와 채우기가 같은 글
      const wasAuto = !_cap(tb);
      if (wasAuto && slot.kind !== 'bullet') { const box = _boxOf(tb), h = Math.max(20, Math.round(box.offsetHeight)); box.dataset.fixedH = String(h); box.style.minHeight = h + 'px'; }   // ★미카사 52판 ②: 본문 auto = 지금 높이 그대로 채움(현빈 «높이만큼») — «문장 하나 높이»는 불릿만
      else if (wasAuto) {   // auto 상자 = 그 순간 높이를 굳힘 · ★189 미카사 49판(지디 261201): 한 줄 auto 불릿이 «Sint» 낱말 하나 → 최소 «문장 하나»는 들어갈 높이로(불릿 = li 하나 = 문장 하나)
        const box = _boxOf(tb), h0 = Math.round(box.offsetHeight);
        applyLorem(tb, { unit: 'sentence', lang: 'en', n: 1, seed });   // 문장 하나를 넣어 본 높이(상자가 글을 따름) · ⛔씨앗을 아래와 같게 — 다르면 짧은 문장으로 잰 높이에 긴 문장이 와 다시 낱말(Intel ty-lm2c 2회 중 1)
        const h = Math.max(20, h0, _contentH(box));
        box.dataset.fixedH = String(h); box.style.minHeight = h + 'px';
      }
      if (!applyLorem(tb, { unit: slot.kind === 'bullet' ? 'sentence' : 'word', lang: 'en', n: null, seed })) return;   // 불릿 = 줄마다 낱말 한 줄(낱말 단위면 li 하나에 낱말 하나)
      if (wasAuto) { const m = JSON.parse(tb.dataset.lorem); m.a = 1; tb.dataset.lorem = JSON.stringify(m); }   // 표식에 «원래 Hug» — 저장본에도 실려 다시 연 뒤 꺼도 auto 로
      tb.dataset.loremBefore = before;
    }
    paint();
    window.triggerAutoSave?.();
    window.pushHistory?.();   // ★적용 뒤 찍기(push-after)
  });
  paint();
  return btn;
}
if (typeof window !== 'undefined') Object.assign(window, { loremRefit, loremMark, applyLorem, loremStale });
/* 356 r3(지디 GO · r1 ③ 판정 뒤집음) — 글을 쳐도 라이브 키는 그대로 둔다: 한 글자 치고 지우면 해시가 다시 맞아 켬 그대로 · 끄면 원문(r2 PLAUSIBLE 3).
   낡은 키가 파일·표본에 안 남는 건 직렬화가 맡는다(붙여넣기·AI·MCP 처럼 input 없는 길까지 · r2 CONFIRMED 1). ⛔여기 input 즉시 지우기를 되살리지 마라. */

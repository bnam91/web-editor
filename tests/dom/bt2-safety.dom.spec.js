/* bt2-safety.dom.spec.js — BT2(버블·챗 «줄») 안전판 C0. ★코드보다 «먼저» 박는 시험 (2026-10-04 태양 lane-bt2-lines)
 *
 * 무엇을 지키나 — BT2 가 «건드리면 안 되는» 세 자리를 핀(df43db91 = BT2 전) 그대로 잠근다.
 *   T1  챗 차등 골든 — 합성 설정 N 개를 핀 렌더러로 그린 결과(innerHTML + block.style.cssText)를 골든으로 뜨고,
 *       BT2 뒤 렌더러가 «lines 가 없는 한» 바이트로 같은지 잰다. ⚠️기존 BT-CLOCK(bt-bubble-chat.dom.spec.js:284)은 «한 설정»만 잠근다.
 *       설정은 현빈 계정 센서스(BT2-COND.md §3)에 나온 «기본값 아닌 속성»을 골고루 섞어 만든 «합성»이다(현빈 데이터 아님).
 *   T1b 옛 버블 왕복 — data-lines 없는 버블 여러 꼴을 «실제 저장(getSerializedCanvas) → 실제 불러오기(sanitize+innerHTML+rebindAll)»로
 *       돌려 블럭 outerHTML 이 핀과 같은지 잰다. + BT2 의 줄 렌더(window.lnRenderBubble)가 «한 번도» 안 불린다.
 *   T6  그리드 패널 HTML 바이트 스냅샷 — 줄바·줄 꾸미기·Typography 를 host 인자로 바꾸는 리팩터(C2)가 그리드 패널을 한 바이트도 안 바꿨나.
 *   T5r ★«BT2 가 만들 위험»의 증명 — 지금(핀)은 메시지에 lines 가 «없어서» 실제 유실은 0 이다. 그러나 lines 를 얹는 순간
 *       updateChatBlock{editMessage} 가 그것을 지운다(chat-block.js _normMsg 가 아는 필드로만 다시 만든다). 그 «모양»이 실재함을
 *       test.fail() 로 «빨강을 기대»해 박는다. BT2 C5 가 고치면 test.fail 을 걷는다(걷지 않으면 «예상 밖 통과»로 빨강 — 잊을 수 없다).
 *
 * 골든 뜨기: BT2_GOLDEN=update 로 «핀 판(C0 커밋)»에서 한 번. ⛔BT2 코드가 들어간 판에서 다시 뜨지 마라(그러면 무엇과도 같아진다).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/bt2-safety.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const SEC = `<div class="section-block" data-section="1" id="sBT2"><div class="section-hitzone"></div>
  <div class="section-inner" style="padding-left: 60px; padding-right: 60px;" data-padding-x="60"></div></div>`;
/* BT2_GOLDEN_DIR — 시험용 덮어쓰기(양성대조 판이 «진짜» 골든을 안 건드리게 사본 폴더로). 평소엔 비워라. */
const GOLD = (n) => path.join(process.env.BT2_GOLDEN_DIR || path.join(__dirname, 'fixtures'), `bt2-${n}-golden.json`);
const UPDATE = process.env.BT2_GOLDEN === 'update';

async function freshCanvas(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  await bootApp(page);
  await page.evaluate((h) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', h); window.rebindAll?.();
    window.selectSection(document.getElementById('sBT2'));
  }, SEC);
}

/* ★갱신 가드(지디 2026-10-04 · integ12) — 옛 골든 대 새 값을 상태마다 «조각 diff»(태그 경계로 자른 토막 · Myers)로 재서
 *   «지워진 토막»이 하나라도 있으면 쓰기를 «거절»하고 실패한다. 더해진 토막의 id 를 메시지에 찍는다.
 *   까닭: 이 골든은 «변경 감지기»라 갱신이 정상 절차인데, 사람 눈으로 「지워진 줄 0 · 더해진 id 가 그 묶음 것뿐」을
 *   확인하다 두 번 놓쳤다(integ8 G2-b · integ11 G4). ⇒ 손이 아니라 단언으로.
 *   ⚰️(옛) 속성 하나만 바뀐 토막도 «지움+더함»으로 셌다 → ★224(지디 09:0x) 부터 «같은 태그 ∧ 같은 id» 짝은 «바뀜» — 거절 아님 ·
 *     사람이 볼 몫은 [GOLDEN-GUARD] «바뀐 id(속성)» 줄 + annotation golden-changed-ids 로 남긴다(tests/dom/_golden-guard.js). */
/* ★★[2026-10-07 지디] 비교용 «공백 정규화» — ⛔골든에 «쓰는» 값은 손대지 않는다, 이 가드의 «견주기»만 그렇다.
 *   ★까닭: 「알약 둥글기」(현빈 요청 · 2500b7da)가 템플릿에 ${...} 가지를 끼우면서 8개 상태 전부의
 *          `</div>` 앞에 «빈 줄 하나»가 늘었다. 그러면 토막 diff 가 그걸 «지움＋더함»으로 세서
 *          ★기능 손실 0건인데도 갱신을 거절한다 ⇒ 그 거절을 피하려고 가드를 끄는 쪽으로 몰린다.
 *   ★그래서 «무엇을 보려던 가드였나»를 지킨다: ★태그·속성·글자의 변화는 그대로 잡고, ★토막 사이 공백만 무시한다.
 *   ⛔통제를 «거두는» 수는 «설치하는» 수와 같은 검증을 받는다 ⇒ BT2_T6_MUT=del(prop-row 하나 뺌)이
 *      ★여전히 «갱신 거절 빨강»인지 매번 확인하라. 2026-10-07 실측: del=거절(rc 1) · 평소=통과(rc 0). */
const { _guardNoDeletes } = require('./_golden-guard.js');   // ★224 — 순수 함수는 그 파일(유닛이 잰다)

function golden(name, got, { guardDeletes = true } = {}) {
  const f = GOLD(name);
  if (UPDATE && guardDeletes && fs.existsSync(f)) {
    const { dels, addedIds, changedIds } = _guardNoDeletes(name, JSON.parse(fs.readFileSync(f, 'utf8')), got);
    expect(dels.map(r => `${r.state}: −${r.del.length} (${r.del.slice(0, 3).join(' | ').slice(0, 300)})`),
      `★갱신 거절 — 옛 골든에서 «지워지는» 토막이 있다(지워진 줄 0 이어야 한다). 더해진 id: ${addedIds.join(', ') || '없음'}`).toEqual([]);
    test.info().annotations.push({ type: 'golden-added-ids', description: addedIds.join(', ') || '(없음)' });
    test.info().annotations.push({ type: 'golden-changed-ids', description: changedIds.join(', ') || '(없음)' });   // ★224 — 사람이 볼 «바뀐 id»
    console.log(`[GOLDEN-GUARD] ${name}: 지워진 토막 0 · 더해진 id = ${addedIds.join(', ') || '없음'} · 바뀐 id(속성) = ${changedIds.join(', ') || '없음'}`);
  }
  if (UPDATE) {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(got, null, 2) + '\n');
    test.info().annotations.push({ type: 'golden', description: `wrote ${f}` });
    return;
  }
  expect(fs.existsSync(f), `골든 파일이 있다(${path.basename(f)})`).toBe(true);
  expect(got).toEqual(JSON.parse(fs.readFileSync(f, 'utf8')));
}

// ─────────── T1 챗 차등 골든 ───────────
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const CHAT_CONFIGS = [
  { name: 'default', ds: {}, msgs: null },
  { name: 'tail300-pad40-bleed-profile', ds: { tailScale: '300', bubblePadding: '40', fullBleed: 'true', showProfile: '1' },
    msgs: [{ text: '안녕', align: 'left' }, { text: '네', align: 'right' }] },
  { name: 'tail0-maxw50-name-profsize', ds: { tailScale: '0', bubbleMaxW: '50', showProfile: '1', showName: '1', profileSize: '80', profileGap: '20', profileOffsetY: '10' },
    msgs: [{ text: '이름 있음', align: 'left', profileName: '상담원' }, { text: '우측 이름', align: 'right', profileName: '나' }] },
  { name: 'colors-radius-gap-font', ds: { bgLeft: '#fdfdfd', bgRight: '#8f8f8f', colorLeft: '#222222', colorRight: '#fefefe', radius: '28', padding: '30', gap: '20', fontSize: '44' },
    msgs: [{ text: '왼', align: 'left' }, { text: '오', align: 'right' }, { text: '왼2', align: 'left' }] },
  { name: 'stars-hide-img-br-b-5msgs', ds: { showProfile: '1', showName: '1' },
    msgs: [
      { text: '별 <b>굵게</b>', align: 'left', stars: 4, profileName: 'A & "B" <c>' },
      { text: '줄<br>바꿈', align: 'left', hideProfile: true },
      { text: '그림 프로필', align: 'left', profileImg: PNG, profileName: '그림' },
      { text: '네~\n두 줄', align: 'right', stars: 0 },
      { text: '끝', align: 'right' },
    ] },
  { name: 'tail442-pad0-profile-name-hide', ds: { tailScale: '442', bubblePadding: '0', showProfile: '1', showName: '1' },
    msgs: [{ text: '하나', align: 'left', profileName: '갑' }, { text: '둘', align: 'left', profileName: '갑', hideProfile: true }] },
  { name: 'font26-maxw100-bleed-off', ds: { fontSize: '26', radius: '16', bubbleMaxW: '100', fullBleed: 'false' },
    msgs: [{ text: '길고 긴 메시지 '.repeat(8), align: 'left' }] },
  { name: 'single-right-tail255', ds: { tailScale: '255' }, msgs: [{ text: '혼자', align: 'right' }] },
];
test('T1 챗 차등 골든 — lines 없는 챗 N=8 설정의 렌더(innerHTML·style)가 핀(df43db91)과 바이트 같다', async ({ page }) => {
  await freshCanvas(page);
  const got = await page.evaluate((configs) => {
    const out = {};
    for (const cf of configs) {
      document.querySelectorAll('.chat-block').forEach(b => b.closest('.row')?.remove());
      window.selectSection(document.getElementById('sBT2'));   // 지운 블럭이 선택돼 있었다 — 섹션을 다시 골라야 add 가 산다
      window.addChatBlock(cf.msgs ? { messages: cf.msgs } : {});
      const b = document.querySelector('.chat-block');
      Object.assign(b.dataset, cf.ds);
      window.renderChatBlock(b);
      out[cf.name] = { html: b.innerHTML.split(b.id).join('ID'), style: b.style.cssText, msgs: b.dataset.messages };
    }
    return out;
  }, CHAT_CONFIGS);
  expect(Object.keys(got).length, '전제: 설정 8개를 다 그렸다').toBe(8);
  expect(Object.values(got).every(g => g.html.includes('chb-btext')), '전제: 모든 설정에 본문 칸이 있다').toBe(true);
  golden('chat-render', got, { guardDeletes: false });   // ★예외(212 §2) — 값이 객체 꼴이라 _golden-guard 가 못 읽는다(던진다 · 292) · 결함 아님
});

// ─────────── T1b 옛 버블 왕복 ───────────
test('T1b 옛 버블(data-lines 없음) — 실제 저장→불러오기 뒤 outerHTML 이 핀과 같고, 줄 렌더는 0회', async ({ page }) => {
  await freshCanvas(page);
  const got = await page.evaluate(() => {
    const mk = (tail) => { window.addSpeechBubbleBlock(tail); const all = [...document.querySelectorAll('.speech-bubble-block')]; return all[all.length - 1]; };
    const b1 = mk('left');                                                     // 기본·placeholder
    const b2 = mk('right'); window.updateSpeechBubbleBlock(b2.id, { text: '오른쪽 말풍선', bubbleStyle: 'imessage' });
    const b3 = mk('center'); window.updateSpeechBubbleBlock(b3.id, { text: '가운데', bubbleStyle: 'apple', showSender: true, senderName: '홍길동' });
    const b4 = mk('left'); window.updateSpeechBubbleBlock(b4.id, { text: '배경색', bubbleBg: '#ffeeaa' });
    const b5 = mk('left'); {                                                    // 서식 든 본문(센서스: 31 중 1 이 div 자식)
      const tb = b5.querySelector('.tb-bubble'); delete tb.dataset.isPlaceholder;
      tb.innerHTML = '첫 줄<div>둘째 <b>굵게</b></div>'; tb.style.fontSize = '36px'; tb.style.color = 'rgb(10, 20, 30)';
    }
    const ids = [b1, b2, b3, b4, b5].map(b => b.id);
    window.deselectAll?.();
    let calls = 0;
    const spy = (name) => { const f = window[name]; if (typeof f === 'function') window[name] = function (...a) { calls++; return f.apply(this, a); }; };
    spy('lnRenderBubble');
    const html = window.getSerializedCanvas();
    const c = document.getElementById('canvas');
    c.innerHTML = window.sanitizeCanvasHtml(html);
    window.rebindAll();
    window.deselectAll?.();
    const after = {};
    for (const id of ids) {
      const el = document.getElementById(id);
      after[id] = el ? el.outerHTML : null;
    }
    return { ids, after: ids.map(id => after[id]), calls, nLines: document.querySelectorAll('.speech-bubble-block[data-lines]').length };
  });
  expect(got.after.every(Boolean), '전제: 다섯 버블이 왕복 뒤에도 있다').toBe(true);
  expect(got.nLines, '전제: data-lines 든 버블 0').toBe(0);
  expect(got.calls, 'BT2 줄 렌더가 옛 버블에서 불리지 않는다').toBe(0);
  // id 는 매 판 바뀐다 — 위치 이름으로 바꿔 비교한다
  const norm = got.after.map((h, i) => h.split(got.ids[i]).join(`SB${i}`));
  golden('bubble-roundtrip', norm);
});

// ─────────── T6 그리드 패널 HTML 바이트 스냅샷 ───────────
/* ★이 시험은 «변경 감지기»다 — 그리드 패널에 UI 를 더하면 «반드시» 빨개진다 · 골든 갱신(BT2_GOLDEN=update)이 정상 절차다.
 *   ⛔단 갱신 «전»에 「지워진 줄 0」과 「더해진 id 가 그 묶음 것뿐」을 먼저 확인하라 — 사람 눈으로 두 번 놓쳤다(integ8 G2-b · integ11 G4).
 *   ⇒ 그 확인을 손이 아니라 «단언»으로 걸었다: 갱신 모드에서 지워지는 토막이 있으면 쓰기를 거절하고 실패한다(golden guardDeletes ·
 *     더해진 id 목록은 콘솔 [GOLDEN-GUARD] 줄과 annotation 에 찍힌다 — 그 목록이 «이 묶음 것뿐»인지는 갱신하는 사람이 본다).
 *   양성대조 주입(시험용 · 평소 무관): BT2_T6_MUT=del → 패널 «첫 prop-row 하나를 뺀» 값 → 갱신 거절 빨강 / BT2_T6_MUT=add → 줄 하나 «더함» → 갱신 통과. */
/* 핀 갱신 기록 — 261129 탑(rpqa 공용 S2 g3#3): 위아래 여백 줄 = 표준 패딩 슬롯(상하만) — Padding 절 1곳 · 지운 컨트롤 0 · 칸 aria-label «Padding» 더함 · 라벨 면제 1(줄 270) */
/* 핀 갱신 기록 — 261201 탑-typo: rpqa A6(지디 261129 g3#5) Stroke 미리셋 한 줄 + 외곽선·칸 사이 줄 하위 머리 ＋/− — 끈 판이라 변 고르개 단추 6·괘선 몸 컨트롤(열 하나) 빠짐 · 미리셋 6 + 체크 2 더함 · 그 밖 무변(T6_SPEC.a6) */
/* 핀 갱신 기록 — 261129 탑-asks: rpqa asks A5(b168e6ba9 · g3#4) 그리드 블럭 배경 켬/끔 = Fill 머리 ＋ — block 상태 = 체크 grd-bbg-toggle 1 지움 ↔ ＋ grd-bbg-fill-add 1 더함 · 하위 제목 «블럭 배경» 1 빠짐(T6_SPEC.SWAP 한 쌍) · 끈 판 Fill 빈 판(ui-fill) · 나머지 7상태 무변 · 판정 ①~⑥ 통과 · del 양성대조 여전히 거절 */
/* 핀 갱신 기록 — 261123 탑(2): check 이관(현빈 261123 «온/오프 = 체크» · 태양 §2c) — 8상태 각 1줄 · BT2_GOLDEN=update 판정 ①~⑥ 통과(라벨은 체크 옆 글 · 머리 «켜기» 는 제목 아님 · 컨트롤 ③ 그대로) */
/* 핀 갱신 기록 — 261123 탑: c01213d37(QA dev37 권고 묶음 1 «그리드 Position 빈 줄» · 지디 GO) 이 Position 절 빈 칸 자리에 상태 라벨 «흐름 안에 있음»을 넣음(떴을 때 «섹션 위에 떠 있음» 과 짝) → 8상태 각 +1 줄 · 지운 토막 0(가드 통과) */
let KB = (x) => x;   // 0.9.16 A 한→영 되돌림 짝(tests/unit/_ko-sweep-back.mjs · 지디 261225 미리 GO)
const kbDeep = (v) => (typeof v === 'string' ? KB(v) : Array.isArray(v) ? v.map(kbDeep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, kbDeep(x)])) : v);
test.beforeAll(async () => { KB = (await import(require('url').pathToFileURL(require('path').join(__dirname, '..', 'unit', '_ko-sweep-back.mjs')).href)).koSweepBack; });
test('T6 그리드 패널 — 상태 7가지의 우측 패널 HTML 이 핀과 바이트 같다(C2 host 리팩터 무변 증인)', async ({ page }) => {
  await freshCanvas(page);
  const got = await page.evaluate((png) => {
    window.addGridBlock({ cols: [
      { lines: [{ type: 'h2', text: '제목' }, { type: 'body', text: '본문', color: '#123456', fontSize: 30 }, { type: 'gap', height: 20 },
                { type: 'divider' }, { type: 'image', imgSrc: png, height: 40 }, { type: 'label', text: '알약', bg: '#eeeeee' }] },
      { lines: [] },
    ] });
    const b = document.querySelector('.grid-block');
    const panel = document.querySelector('#panel-right .panel-body');
    const states = [['block', null], ['h2', { r: 0, c: 0, li: 0 }], ['body', { r: 0, c: 0, li: 1 }], ['gap', { r: 0, c: 0, li: 2 }],
                    ['divider', { r: 0, c: 0, li: 3 }], ['image', { r: 0, c: 0, li: 4 }], ['badge', { r: 0, c: 0, li: 5 }], ['empty', { r: 0, c: 1, li: null }]];
    const out = {};
    for (const [n, a] of states) {
      window.showGridProperties(b, a);
      /* ★기대 바뀜(409② · 지디 (가)) — 우측 패널 Design/Component 탭 줄(.prop-panel-tabs) 요소 하나만 걷고 견준다 · 그 밖 바이트 그대로 */
      const c = panel.cloneNode(true); c.querySelector('.prop-panel-tabs')?.remove();
      out[n] = c.innerHTML.split(b.id).join('ID');
    }
    return out;
  }, PNG);
  const MUT = process.env.BT2_T6_MUT;
  if (MUT === 'del') got.block = got.block.replace(/<div class="prop-row"[\s\S]*?<\/div>/, '');   // 시험용 — 줄 하나 «뺌»
  if (MUT === 'add') got.block = got.block + '<div class="prop-row" id="zz-t6-added"></div>';      // 시험용 — 줄 하나 «더함»
  if (MUT === 'plant') got.block = got.block.replace(/(<div class="prop-row"[^>]*>)/, '$1<input type="number" id="zz-t6-planted">');   // 시험용 — Stroke 부품 «밖» 첫 줄에 칸 하나(표준 Stroke 이관 절이 구멍이 아님 = 거절돼야)
  if (MUT === 'aria') got.block = got.block.replace(/(<(?:input|button|select|textarea)\b[^>]*?) aria-label="[^"]*"/, '$1');                       // 시험용 — 컨트롤의 aria-label 하나 «뺌»(U1 ③-aria 양성대조)
  if (MUT === 'ariaval') got.block = got.block.replace(/(<(?:input|button|select|textarea)\b[^>]*? aria-label="[^"]*)"/, '$1 zz"');   // 시험용 — aria-label 하나 «값 바꿈»(ARIA_CHANGE 명부 밖 = 여전히 거절 양성대조 · ★기대 바뀜 탑 261125)
  expect(Object.keys(got).length, '전제: 상태 8개').toBe(8);
  expect(got.h2.includes('grd-line-summary'), '전제: 줄을 고르면 줄바 요약이 뜬다').toBe(true);
  /* ★U1(right-panel-unify · 2026-11-13) 골든 재생성 «판정식»(플랜 §6-2) — 옛 골든 → 새 산출의 차이가 «아래 뜻한 꼴뿐»일 때만 쓴다(덮어쓰기 아님).
   *   뜻한 차이(U1 명세):
   *   ① 틀 껍데기 — 맨 위 절이 .prop-section[data-sec] + 머리(.prop-sec-head) 로 바뀐다 → 비교 «밖»(껍데기는 panel-section-gate 가 잰다).
   *   ② ★기대 바뀜(345 grid v1.1 · 현빈 OK 13678 · DESIGN-② D6) — 머리 스코프칩 넷 걷힘 → «대상» 고르개 #grd-target 하나(상태마다 있어야 한다).
   *   ③ 컨트롤(input/select/button/textarea)의 {태그·id·type·data-*·checked·disabled·value·placeholder} 다중집합은 «같다»
   *      (data-scope 는 새 표식이라 뺀다 · 이름만 바뀐 data: bbg-x/y → bbg-h/v · cpos-x/y → cpos-h/v · ★title 만 비교 밖 — 까닭 문구가 title 로 옮겨 갔다).
   *      placeholder 뜻한 바뀜은 PH_CHANGE 한 줄뿐: 행 높이 칸(.grd-row-h-item) 「auto」 → 「자동」/「자동 · <n>」(⑦-A 실측 높이).
   *      aria-* — 짝지은 컨트롤마다 옛 aria 는 새것에 «같은 값»으로 남아야 한다(지움·값 바뀜 = 빨강) · 새로 «더한» aria 만 허용.
   *   ④ 라벨 — 같은 줄 첫 컨트롤로 짝지어 글자가 같다. 스코프 표기로 바뀐 여섯만 예외(LABEL_TO).
   *   ⑤ 하위 제목(틀 머리 밖 .prop-section-title · 순서 무관 다중집합) — 옛 것에서 「Layout」(틀 머리가 맡는다)과 «컨트롤 0개인» 「Typography」(빈 절 · 시트 티켓)만 빠진다. 더해지는 것 0.
   *   ⑥ prop-hint — 새 ⊆ 옛 · 빠진 것은 전부 HINT_GONE 정규식에 걸린다 · 새 산출 상태마다 ≤ 2 · data-sec 절 ≥ 1.
   *   양성대조: BT2_T6_MUT=del(첫 prop-row 뺌) → ③ 빨강(컨트롤 사라짐) · BT2_T6_MUT=aria(aria-label 하나 뺌) → ③-aria 빨강 · 둘 다 갱신 거절.
   *            aria 값 뜻한 바뀜은 ARIA_CHANGE 둘뿐(★기대 바뀜 · 크기 모드 영어) · BT2_T6_MUT=ariaval(aria-label 하나 값 바꿈) → ③-aria 빨강 · 갱신 거절.
   *            BT2_T6_MUT=add 는 ③ 통과(id 있는 빈 줄 — 컨트롤 0). */
  const T6_SPEC = {
    added: ['grd-target'],
    /* ★② 0914(345 · 현빈 OK 13678 · 13671 · 11848 · DESIGN-② D3·D6·D7) — 지움 = 칩 넷 · 더함 = 열/행 두 칸 + 모든 칸 조각(이제 칸을 골라도 그림) ·
       못 받는 칸의 disabled(data-grd-dim)는 키에서 뺀다(흐림 표는 grid-dc-0914 T2) · 접이 제목 «칸 꾸미기…» 걷힘 */
    target13678: { removedIds: ['grd-scope-block', 'grd-scope-col', 'grd-scope-row', 'grd-scope-line'], addedIds: ['grd-cols-number', 'grd-rows-number'],
      scope: '[data-scope="all row col"], [data-scope="all"], [data-scope="all col"], [data-scope="all row"]', titleGone: '^칸 꾸미기' },
    /* ★U1 뒤 갱신(261118 cand3 · 태양) — 옛 골든에 이미 있는 컨트롤은 «더함» 면제 없이 ③ 그대로 견준다(아래 :pool) ·
       그 뒤 뜻한 «더함»은 상태를 못박아 한 줄씩: 0.9.13 MOTION ea315d24e 블럭만 고른 판의 GIF 단추. */
    addedLater: [{ id: 'open-anim-btn', states: ['block'], why: '0.9.13 MOTION 3단계 신호등 ea315d24e — _helpers.js animGifBtnHTML' },
      /* GRID-ROW-PADDING-PER-SIDE-01(6c2461ddb) 칸 안쪽 여백 묶음 사슬 단추 — 지디 261119 지혜맥 갱신 거절 목록 = 8상태 모두 이 단추 «하나»만 더해짐(뜻한 ③ 더함) */
      { id: 'grd-cell-pad-chain', states: ['h2', 'body', 'gap', 'divider', 'image', 'badge', 'empty'], why: 'GRID-ROW-PADDING-PER-SIDE-01 6c2461ddb — 칸 꾸미기 패딩 사슬(.prop-chain-btn)' },
      { id: 'grd-cellall-pad-chain', states: ['block'], why: 'GRID-ROW-PADDING-PER-SIDE-01 6c2461ddb — 모든 칸 패딩 사슬(.prop-chain-btn)' },
      /* ★기대 바뀜(RP-PRD-PREEXIST-FAIL-01 · 261121) — 블록 «Template» 절(c5686f5a7 · 시안 v10 Q37 · 현빈 GO 261120)이 모든 블럭 패널 끝에 붙는다.
         지혜맥 갱신 거절 목록 = 8상태 모두 이 여섯 «만» 더해짐(지움 0) ⇒ 뜻한 ③ 더함. */
      /* ★기대 바뀜(224 fd73e2203 · 미카사 18판 A · 탑 261127) — 그리드 Effects 절이 늘 선다(붙일 효과 없음 = 머리 «효과 추가…» 비활성 select · effects-registry fxAddOffHTML) · 이 판 8상태 모두 블럭 배경 끔 = 그 select «하나»만 더해짐(지움 0) */
      { id: 'grd-fx-add', states: ['block', 'h2', 'body', 'gap', 'divider', 'image', 'badge', 'empty'], why: '224 fd73e2203 — 그리드 Effects 절 빈 머리(비활성 «효과 추가…»)' },
      ...['blk-tpl-toggle', 'blk-tpl-name', 'blk-tpl-folder', 'blk-tpl-folder-new', 'blk-tpl-tags', 'blk-tpl-save'].map((id) => ({ id, states: ['block', 'h2', 'body', 'gap', 'divider', 'image', 'badge', 'empty'], why: '블록 Template 절 c5686f5a7 — _panel-frame.js(Q37 · 현빈 GO 261120)' }))],
    /* ★표준 Stroke 이관(현빈 Stroke GO 261123 · 지디 261124 (가)) — 그리드 «모든 칸 테두리»·«블럭 외곽선» = 표준 Stroke 부품: 지움 = 옛 굵기 슬라이더 1 · 외곽선 단추 키 = 부품 덧속성(data-stroke-edge/edge-preset · type=button)만 바뀜 · 더함 = Stroke 부품 범위 안 컨트롤만(머리 ＋/− · 위치 · ⫶ 팝오버 · edge 슬롯) · 라벨 ④ «굵기»(슬라이더 줄) 1 · 양성대조 BT2_T6_MUT=plant(Stroke 밖에 칸 하나) = 여전히 거절 */
    strokeStd: { removedIds: ['grd-border-w-slider'], keyDrop: ['data-stroke-edge', 'data-edge-preset'], scope: '[data-part="stroke"], .ui-stroke-pop, .ui-stroke-slot, #grd-outline-group, label:has(> #grd-stroke-on)', labelGone: ['grd-border-w-slider'] },
    /* ★표준 Position P2(현빈 6-2 확정 261124 · 0.9.14 73행) — 흐름 안 그리드 = 정렬 6·X/Y 를 «disabled» 로 보인다(숨김 아님) · 더함 = 이 두 줄 범위 안 컨트롤만(밖 더함은 그대로 거절) */
    posFlow: { scope: '[data-float-align-row="flow"], [data-pos-flow]' },
    /* ★그리드 Position «흐름 안에 있음» 상태 줄 걷음(현빈 261124 19:22 «없어도 될 듯») — IAL 단추는 표준 머리 엔드슬롯으로(id 무변 · 라벨만 사라짐) · 머리 슬라이드 토글 = 회전 없음 → disabled 하나 더함 */
    posHead: { labelGone: ['grd-float-toggle'], addedIds: ['grd-rot-slide'] },
    /* ★기대 바뀜(C7 ③ · 현빈 13121·13264·13320 · pos db2e0a850 · 탑 판단 ①): Position 절 «안»만 면제 — 지움 = 머리 슬라이드 단추(grd-rot-slide · ①) · 흐름 정렬 셋·X/Y 의 disabled 판(③ 활성으로 바뀜) · 더함 = 정렬 6(inner · ⑤ «안의 블럭 기준») + 사슬 «글자 정렬도 같이»(④) · 그 밖 Position 바뀜은 그대로 거절 */
    pos13121: { scope: '.prop-section[data-sec="position"]', removedIds: ['grd-rot-slide', 'grd-x-number', 'grd-y-number'] },
    /* ★기대 바뀜(표준 Appearance/Layout · 현빈 261124 L-4/7 슬라이더 걷음 · C4) — 그리드 너비·열/행 간격·블럭 간격·블럭 배경 코너 = 표준 Layout/Appearance 부품:
       지움 = 옛 슬라이더 넷 + «100%» 단추(→ 너비 모드 고르개 grd-width-mode) · 그 줄 라벨(첫 컨트롤 = 슬라이더라 줄 키가 슬라이더 id)은 부품 칸 이름으로 · 숫자 칸 id·value 무변(③ 그대로 짝) ·
       grd-width-number placeholder «자동» 걷힘(= 모드 고르개가 말한다) · 더함 = 부품 안(모드 고르개·비율 사슬 막힘·Opacity 칸) + Appearance 머리 눈(보류) 만 · 밖 더함은 그대로 거절(plant 양성대조) */
    layAppStd: { removedIds: ['grd-col-gap-slider', 'grd-row-gap-slider', 'grd-child-gap-slider', 'grd-width-slider', 'grd-width-auto', 'grd-bbg-radius-slider'], phDrop: ['grd-width-number'],
      scope: '[data-part="layout"], [data-part="appearance"], .prop-sec-head .ui-app-eye' },
    PH_CHANGE: [{ sel: '.grd-row-h-item', from: '^auto$', to: '^Hug( · \\d+)?$' }],   // ★기대 바뀜(크기 모드 영어 · 현빈 261125 17:36)
    /* ★기대 바뀜(표준 Layout 크기 모드 영어 · 현빈 261125 17:36 layout-en · 탑 워커 261125) — aria 값 바뀜은 이 명부 둘뿐 · 바뀐 토막 밖 글자는 그대로여야(밖 바뀜 = 빨강 · BT2_T6_MUT=ariaval 양성대조) */
    ARIA_CHANGE: [
      /* ★기대 바뀜(s0pos e8513a0e3 · 옛 그리드 패널 낱말 영어 · 지디 15:1x · 가드 길 · 정확한 칸 둘) — 줄 − 단추 · 알약 모서리 */
      { sel: '#grd-line-del-btn', attr: 'aria-label', from: '^삭제$', to: '^Remove row$' }, { sel: '#grd-badge-radius', attr: 'aria-label', from: '^알약 모서리 둥글기$', to: '^Pill radius$' },
      { sel: '#grd-width-mode', attr: 'aria-label', from: '^너비 모드$', to: '^Width sizing$' }, { sel: '#grd-ratio', attr: 'aria-label', from: '\\(자동\\)', to: '\\(Hug\\)' },
      /* ★기대 바뀜(U10 · 지디 13678 Position 흐름 정렬 6) — 바깥 줄은 «섹션 기준» · 「안의 블럭 기준」은 inner 줄이 따로 맡는다(바깥 l/c/r 단추 aria-label 끝말만 바뀜) */
      { sel: '[data-float-align]', attr: 'aria-label', from: '안의 블럭 기준$', to: '섹션 기준$' },
      /* ★기대 바뀜(U11 · 지디 13671) — Grid picker 처음 펼침(옛 골든 = 접힘 aria-expanded=false → true · 값 한 쌍만) */
      { sel: '#grd-size-toggle', attr: 'aria-expanded', from: '^false$', to: '^true$' },
      /* ★기대 바뀜(T6 명부 덧 · f3 · 지디 09:3x (나) · 가배 8021b35f6 거절 목록) — S1 90b1fd0d4 · 301138ad3 DESIGN-LABEL-WORDS-UNIFY-01(공용 Stroke 부품 · 낱말 표 E3 Weight·Position·Style · V8 Bevel · V9 Dash length · 510 Join Miter·Round·Miter angle · 792 cap None·Round·Square) */
      { sel: '#grd-border-w-number', attr: 'aria-label', from: '^굵기$', to: '^Weight$' }, { sel: '#grd-stroke-align', attr: 'aria-label', from: '^위치$', to: '^Position$' }, { sel: '#grd-border-style', attr: 'aria-label', from: '^스타일$', to: '^Style$' }, { sel: '#grd-stroke-more', attr: 'aria-label', from: '^Stroke 설정$', to: '^Stroke settings$' }, { sel: '#grd-stroke-pop .ui-stroke-pop-close', attr: 'aria-label', from: '^닫기$', to: '^Close$' }, { sel: '#grd-stroke-pop [data-field="stroke-dash"] input', attr: 'aria-label', from: '^점선 길이$', to: '^Dash length$' }, { sel: '#grd-stroke-pop [data-field="stroke-gap"] input', attr: 'aria-label', from: '^간격$', to: '^Gap$' }, { sel: '#grd-stroke-pop [data-field="stroke-cap"] [data-value="none"]', attr: 'aria-label', from: '^없음$', to: '^None$' }, { sel: '#grd-stroke-pop [data-field="stroke-cap"] [data-value="square"]', attr: 'aria-label', from: '^네모$', to: '^Square$' }, { sel: '#grd-stroke-pop [data-field="stroke-cap"] [data-value="round"]', attr: 'aria-label', from: '^둥글게$', to: '^Round$' }, { sel: '#grd-stroke-pop [data-field="stroke-join"] [data-value="round"]', attr: 'aria-label', from: '^둥글게$', to: '^Round$' }, { sel: '#grd-stroke-pop [data-field="stroke-join"] [data-value="miter"]', attr: 'aria-label', from: '^뾰족$', to: '^Miter$' }, { sel: '#grd-stroke-pop [data-field="stroke-join"] [data-value="bevel"]', attr: 'aria-label', from: '^깎음$', to: '^Bevel$' }, { sel: '#grd-stroke-pop [data-field="stroke-miter"] input', attr: 'aria-label', from: '^Miter 각도$', to: '^Miter angle$' },
      /* ★기대 바뀜(T6 명부 덧 · f3 · 지디 09:3x (나) · 가배 8021b35f6 거절 목록) — S1 Fill·Effects 머리(낱말 표 Y7 Add fill·Remove fill) · 색 변수 칩(L52 Accent) */
      { sel: '#grd-bbg-fill-add', attr: 'aria-label', from: '^칠 더하기$', to: '^Add fill$' }, { sel: '#grd-typo-fill-remove', attr: 'aria-label', from: '^칠 지우기$', to: '^Remove fill$' }, { sel: '#grd-typo-fill-eye', attr: 'aria-label', from: '^숨기기$', to: '^Hide$' }, { sel: '#grd-fx-add-btn', attr: 'aria-label', from: '^효과 추가$', to: '^Add effect$' }, { sel: '.cv-chip[data-cv-name="primary"]', attr: 'aria-label', from: '^메인 ', to: '^Primary ' }, { sel: '.cv-chip[data-cv-name="secondary"]', attr: 'aria-label', from: '^보조 ', to: '^Secondary ' }, { sel: '.cv-chip[data-cv-name="accent"]', attr: 'aria-label', from: '^강조 ', to: '^Accent ' },
      /* ★기대 바뀜(T6 명부 덧 · f3 · 지디 09:3x (나) · 가배 8021b35f6 거절 목록) — S1-add 3215969ca · cea6430bc 접기 aria 공통 법(U1 Collapse · U21 Expand + 대상) · J2 Vertical padding(5f70f23e0) */
      { sel: '[data-fold-for="psec-position"]', attr: 'aria-label', from: '^Position 접기$', to: '^Collapse position$' }, { sel: '[data-fold-for="psec-size-group"]', attr: 'aria-label', from: '^Layout 접기$', to: '^Collapse layout$' }, { sel: '[data-fold-for="grd-anim-section"]', attr: 'aria-label', from: '^GIF 펼치기$', to: '^Expand gif$' }, { sel: '#grd-cellpady-number', attr: 'aria-label', from: '^Padding$', to: '^Vertical padding$' },
      /* ★기대 바뀜(T6 명부 덧 · f3 · 지디 09:3x (나) · 가배 8021b35f6 거절 목록) — s0fill f1f0e3cfe S1 낱말(낱말 표 X10 Target · 861 Outer stroke · Cell lines) */
      { sel: '#grd-target', attr: 'aria-label', from: '^대상$', to: '^Target$' }, { sel: '#grd-outline-on', attr: 'aria-label', from: '^블럭 외곽선$', to: '^Outer stroke$' }, { sel: '#grd-rule-on', attr: 'aria-label', from: '^칸 사이 줄$', to: '^Cell lines$' }],
    /* ★기대 바뀜(rpqa asks A5 · 지디 261128 g3#4) — 블럭 배경 켬/끔 = 옛 머리 체크(grd-bbg-toggle) → 표준 Fill 머리 ＋(grd-bbg-fill-add · fillHeadToolsHTML) · 키 blockBgOn 무변 · 이 한 쌍만(옛 것이 없고 새 것이 선 때만) · 그 밖의 지움/더함은 그대로 거절(del 양성대조) */
    SWAP: [{ from: 'grd-bbg-toggle', to: 'grd-bbg-fill-add', title: '블럭 배경', why: 'rpqa asks A5 b168e6ba9 — 체크 줄 하위 제목 «블럭 배경»도 같이 감(이름 = Fill 절 머리 · 절 title)' },
      /* ★기대 바뀜(332 · 탑 261201) — Effects 머리 비활성 «효과 추가…» select → 막힌 ＋ 단추(fxAddOffHTML · 같은 자리 · 같은 까닭 title·aria-label) · 이 한 쌍만 */
      { from: 'grd-fx-add', to: 'grd-fx-add-btn', title: null, why: '332 EFFECTS-ADD-CONSISTENT-01 — 29 패널 한 꼴(머리 ＋)' }],
    /* ★기대 바뀜(A6 · 판정서 · 지디 261129 g3#5) — 「블럭 외곽선」·「칸 사이 줄」 = 하위 머리 ＋/−(grd-outline-on · grd-rule-on) · 꺼지면 몸 없음 → 이 판(둘 다 끔)에선 변 고르개(#grd-outline-group)·괘선 몸(#grd-rule-body) 안 컨트롤·라벨이 «통째로» 빠진다(새 판에 그 그릇이 없을 때만) ·
       더함 = Stroke 몸 맨 위 미리셋 한 줄(#grd-stroke-preset) + 하위 머리 체크 둘만 · 그 밖의 지움/더함은 그대로 거절(del·plant 양성대조) */
    a6: { goneIn: ['#grd-outline-group', '#grd-rule-body'], scope: '#grd-stroke-preset, label:has(> #grd-outline-on), label:has(> #grd-rule-on)' },
    dataRename: { 'data-bbg-x': 'data-bbg-h', 'data-bbg-y': 'data-bbg-v', 'data-cpos-x': 'data-cpos-h', 'data-cpos-y': 'data-cpos-v' },
    /* ★기대 바뀜(340 GRID-PANEL-ALIGN-ONE-ROW-01 · 현빈 12478 · 지디 261205) — 가로·세로 정렬 두 «라벨 줄» → 한 줄(.prop-field-label «Cell alignment» 위 · 묶음 둘 · 긴 뜻 = 묶음 title) ⇒ 두 줄의 .prop-label 이 없어진다 · 단추(③)는 그대로 */
    align340: { labelGone: ['data-ha', 'data-va'] },
    /* ★기대 바뀜 ⑦(343 GRID-PANEL-PICKER-LABEL-ENDSLOT-01 · 현빈 11612·11762 · 지디 261205 판정 ①) — 접이식 머리 꼴 = 세 칸 [Grid picker · 열 N, 행 M · 엔드슬롯 토글] / [Row height · N행 · 토글]:
       ③ 더함 = 엔드슬롯 토글 단추 둘(옛 머리 = div role=button 이라 컨트롤로 안 셌음 · id 그대로) · ⑤ 빠짐 = 옛 하위 제목 «Grid (N×M) — 칸 수 바꾸기» · «행 높이 (N행)»(값은 머리 줄 글) · 그 밖의 지움/더함은 그대로 거절 */
    /* ★기대 바뀜(현빈 12765 Q2 · 969006274) — 애니 단추 Export → 표준 GIF 절(첫 접힘) ⇒ 그 절 머리 접기 단추 하나 더함(id 없음 · data-fold-for=grd-anim-section) · 단추 #open-anim-btn 은 그대로 · 그 밖의 더함은 그대로 거절 */
    /* ★기대 바뀜(696db25c6 · 쟝 ② G1 data-own · 지디 261210) — 두 컨트롤에 data-own 표지가 «붙는다»(id·종류 무변 · 켬/끔 값도 무변): 키의 data-* 목록만 달라 «사라짐/바뀜»+«더해짐» 쌍으로 읽힘 */
    dataOwn: { ids: ['grd-size-toggle', 'grd-rule-on'] },
    /* ★기대 바뀜(② S1 · 쟝 9183f8601 · P7-②-SORT ⓑ) — «모든 칸»·칸 패널 안쪽 여백/모서리 숫자 칸 = 표준 숫자 칸(.ui-s2-cell · 맨 입력 걷음 → 값 끝 한 자리) · 이름이 .prop-label 이 아니라 칸 안 span 으로 옮김 · id·글자 무변(④ 는 그 span 글자로 같은지 잼) */
    s1Std: { ids: ['grd-cellall-padding', 'grd-cellall-radius', 'grd-cell-padding', 'grd-cell-radius'] },
    gif12765: { foldSel: '[data-fold-for="grd-anim-section"], [data-fold-for="psec-position"], [data-fold-for="psec-size-group"]' },   // + f2 켬(59204886c · 쟝): Design 탭 Position·Layout 절 접기 단추 둘(탭 옮김 뒤 새 절 머리 = 표준 엔드슬롯)
    pick343: { addedIds: ['grd-size-toggle', 'grd-rowh-toggle'], titleGone: ['^Grid \\(\\d+×\\d+\\) — 칸 수 바꾸기$', '^행 높이 \\(\\d+행\\)$'] },
    LABEL_TO: { 'data-ha': '가로 정렬', 'data-va': '세로 정렬',   /* ★기대 바뀜(rpqa g3#1 · 탑 261128) — «가로 정렬 · 모든 열»(80/56)·«세로 정렬 · 블록»(68/56) 라벨 칸 잘림 → 짧은 낱말 · 긴 이름 = 라벨 title */ 'grd-cell-align': '가로 정렬 · 이 칸', 'grd-cell-valign': '세로 정렬 · 이 칸', 'grd-line-align': '가로 정렬 · 이 줄', 'data-nva': '세로 정렬 · 이 열',
      /* ★기대 바뀜(T6 명부 덧 · s0fill f1f0e3cfe · 낱말 표 W38 Ratio · X10 Target) */ 'grd-col-ratio': 'Ratio', 'grd-target': 'Target' },
    /* ★기대 바뀜(T6 명부 덧 · s0fill f1f0e3cfe) — 하위 제목 둘 영어(⑤ 이름만 · 컨트롤 ③ 그대로) · ⚠ 낱말 표에 «Block Outline»·«Cell Lines» 줄 없음(aria 는 Outer stroke·Cell lines) = 지디 판정 거리 */
    /* ★기대 바뀜(지디·탑 261213 · s0fill) — 하위 제목 = 사전 L861 Y2 «Outer stroke»·«Cell lines»(aria 와 한 낱말) · 핀(f1f0 판)의 «Block Outline»·«Cell Lines» 도 같은 자리로 접음 */
    TITLE_TO: { '블럭 외곽선': 'Outer stroke', '칸 사이 줄': 'Cell lines', 'Block Outline': 'Outer stroke', 'Cell Lines': 'Cell lines',
      /* ★기대 바뀜(T6 명부 덧 · #416 덧 둘째 · f9 077334098 · 지디 CMP19·20) — 줄 꾸미기 절 머리 영어(⑤ 이름만 · 컨트롤 ③ 그대로) */
      '줄 꾸미기 · 1번째 줄': 'Line style · Line 1', '줄 꾸미기 · 2번째 줄': 'Line style · Line 2', '줄 꾸미기 · 3번째 줄': 'Line style · Line 3', '줄 꾸미기 · 4번째 줄': 'Line style · Line 4', '줄 꾸미기 · 5번째 줄': 'Line style · Line 5', '줄 꾸미기 · 6번째 줄': 'Line style · Line 6' },
    /* ★기대 바뀜(T6 명부 덧 · #416 덧 둘째 · f9 077334098) — 줄바 요약 힌트 영어 = 옛 → 새 «한 쌍씩» 같은 자리(⑥ 글만 · 개수·자리 그대로) */
    HINT_TO: { '1행 1열 · 1번째 줄 (h2) — 직접 지정 0 · 역할 기본 8': 'Row 1 · Column 1 · Line 1 (h2) — 0 overridden · 8 from role',
      '1행 1열 · 2번째 줄 (body) — 직접 지정 2 · 역할 기본 6': 'Row 1 · Column 1 · Line 2 (body) — 2 overridden · 6 from role',
      '1행 1열 · 3번째 줄 — 여백 줄 · 타이포 없음': 'Row 1 · Column 1 · Line 3 — Gap line · no typography',
      '1행 1열 · 4번째 줄 — divider 줄 · 타이포 없음': 'Row 1 · Column 1 · Line 4 — Divider line · no typography',
      '1행 1열 · 5번째 줄 — 그림 줄 · 타이포 없음': 'Row 1 · Column 1 · Line 5 — Image line · no typography',
      '1행 1열 · 6번째 줄 (label) — 직접 지정 0 · 역할 기본 8': 'Row 1 · Column 1 · Line 6 (label) — 0 overridden · 8 from role',
      '1행 2열 · 빈 칸': 'Row 1 · Column 2 · Empty cell' },
    /* ★기대 바뀜(T6 명부 덧 · S1 301138ad3 DISABLED-TEXT-INPUT-TO-ARIA-01) — 그림 줄 높이 칸 = 막힘 표시만 native disabled → readonly + aria-disabled=true(같은 id·값·title · 누락 자 7fd2c491 0.9.14↔f9dd 97 칸 같음 · 둘 다 흐림) · 이 id 하나만 */
    s1AriaDis: { ids: ['grd-img-height'] },
    HINT_GONE: ['^가로×세로 칸 수를 고른다$', '^줄이면 잘린 칸 내용은 사라진다', '^예: 1:1:2', '^행/열 사이 간격', '^격자와 아래 블럭 사이', '^칸 하나만 바꾸려면', '^이 칸에만 적용된다', '^칸과 칸 «사이»', '^자르기 전에는', '^그림 폭이 100%', '^비우면 자동', '행을 열 \\d+개의', '^이 열에 기본값이 걸려'],   // 마지막 = 칸 꾸미기 접기 제목 「· 열 기본값 있음」으로(M4 예산)
  }; T6_SPEC.strokeStd.scope += ', [data-part="fill"]';   /* ★표준 Fill F4(현빈 GO 261124) — 그리드 글자색 줄 = 표준 Fill 부품: 더함 면제 범위에 부품 안(눈·− 막힘 단추)만 · 탑 posFlow 줄과 떨어진 자리(판정 줄 무변) */
  /* ★기대 바뀜(P13 T6 명부 덧 · f3 · 지디 GO · 바탕 scratch bf74b7a19 = train 33cb2b5ee + 공용 P13 앱 c36ed65dc·9c86e0922 + s0pos de12cb4b6 · 거절 240 줄 = 30 갈래 · 칸 이름 정확히 · 넓은 규칙 0) */
  T6_SPEC.ARIA_CHANGE.push(
    /* 정렬 단추 여섯(공용 alignBtn · 9c86e0922 · c36ed65dc) */
    { sel: '[data-ha="left"]', attr: 'aria-label', from: '^왼쪽 정렬$', to: '^Align left$' }, { sel: '[data-ha="center"]', attr: 'aria-label', from: '^가운데 정렬 \\(수평\\)$', to: '^Align center$' }, { sel: '[data-ha="right"]', attr: 'aria-label', from: '^오른쪽 정렬$', to: '^Align right$' }, { sel: '[data-va="top"]', attr: 'aria-label', from: '^위쪽 정렬$', to: '^Align top$' }, { sel: '[data-va="middle"]', attr: 'aria-label', from: '^가운데 정렬 \\(수직\\)$', to: '^Align middle$' }, { sel: '[data-va="bottom"]', attr: 'aria-label', from: '^아래쪽 정렬$', to: '^Align bottom$' },
    /* Position 정렬 «— 섹션 기준» → «— section» · «— 안의 블럭 기준» → «— children»(c36ed65dc · _helpers.js floatAlignRowHTML ⑧) */
    { sel: '[data-float-align="l"]', attr: 'aria-label', from: '^왼쪽 — 섹션 기준$', to: '^Left — section$' }, { sel: '[data-float-align="c"]', attr: 'aria-label', from: '^가로 가운데 — 섹션 기준$', to: '^Center — section$' }, { sel: '[data-float-align="r"]', attr: 'aria-label', from: '^오른쪽 — 섹션 기준$', to: '^Right — section$' }, { sel: '[data-float-align="t"]', attr: 'aria-label', from: '^위 — 섹션 기준$', to: '^Top — section$' }, { sel: '[data-float-align="m"]', attr: 'aria-label', from: '^세로 가운데 — 섹션 기준$', to: '^Middle — section$' }, { sel: '[data-float-align="b"]', attr: 'aria-label', from: '^아래 — 섹션 기준$', to: '^Bottom — section$' },
    { sel: '[data-float-align="l"]', attr: 'aria-label', from: '^왼쪽 — 안의 블럭 기준$', to: '^Left — children$' }, { sel: '[data-float-align="c"]', attr: 'aria-label', from: '^가로 가운데 — 안의 블럭 기준$', to: '^Center — children$' }, { sel: '[data-float-align="r"]', attr: 'aria-label', from: '^오른쪽 — 안의 블럭 기준$', to: '^Right — children$' }, { sel: '[data-float-align="t"]', attr: 'aria-label', from: '^위 — 안의 블럭 기준$', to: '^Top — children$' }, { sel: '[data-float-align="m"]', attr: 'aria-label', from: '^세로 가운데 — 안의 블럭 기준$', to: '^Middle — children$' }, { sel: '[data-float-align="b"]', attr: 'aria-label', from: '^아래 — 안의 블럭 기준$', to: '^Bottom — children$' },
    /* 짧은 라벨·title(c36ed65dc) */
    { sel: '[data-align-text-chain]', attr: 'aria-label', from: '^글자 정렬도 같이$', to: '^Also align text$' }, { sel: '#grd-ratio', attr: 'aria-label', from: '^높이는 내용이 정해요\\(Hug\\) — 비율 사슬 막힘$', to: '^Height follows content \\(Hug\\) — ratio lock unavailable$' }, { sel: '#grd-cellall-padding', attr: 'aria-label', from: '^안쪽 여백\\(px\\)$', to: '^Cell padding \\(px\\)$' }, { sel: '#grd-cellall-radius', attr: 'aria-label', from: '^모서리 반경\\(px\\)$', to: '^Corner radius \\(px\\)$' }, { sel: '#grd-cols-number', attr: 'aria-label', from: '^열$', to: '^Columns$' }, { sel: '#grd-rows-number', attr: 'aria-label', from: '^행$', to: '^Rows$' }, { sel: '#grd-app-eye', attr: 'aria-label', from: '^블럭 보이기 — 보류\\(7-2 · 현빈 261124 10:59\\) · 지금은 섹션만$', to: '^Block visibility — on hold · sections only for now$' });
  T6_SPEC.PH_CHANGE.push({ sel: '#grd-cellall-bg-hex', from: '^없음$', to: '^None$' });
  T6_SPEC.PH_CHANGE.push({ sel: '#grd-badge-hex', from: '^없음$', to: '^None$' }, { sel: '#grd-cell-bg-hex', from: '^없음$', to: '^None$' });   // ★기대 바뀜(s0pos e8513a0e3 · 알약·칸 배경 hex 빈 값 글 None · 가드 길 · 정확한 칸 둘)   // 모든 칸 배경 hex 빈 값 글(c36ed65dc · None)
  /* ★기대 바뀜(s0pos e8513a0e3 · 옛 그리드 패널 낱말 영어 · 지디 15:1x · 가드 길 · 정확한 칸만 · T6 갱신 판정식이 짚은 것 그대로) */
  T6_SPEC.PH_CHANGE.push({ sel: '#grd-divider-hex', from: '^기본$', to: '^Default$' });
  T6_SPEC.ARIA_CHANGE.push({ sel: '#grd-badge-hex', attr: 'aria-label', from: '^알약 배경색$', to: '^Pill fill$' }, { sel: '#grd-cell-bg-hex', attr: 'aria-label', from: '^칸 배경색$', to: '^Cell fill$' }, { sel: '#grd-divider-hex', attr: 'aria-label', from: '^구분선 색$', to: '^Divider color$' });
  Object.assign(T6_SPEC.LABEL_TO, { 'grd-line-kind': 'Row type', 'grd-line-align': 'Alignment', 'grd-badge-color': 'Pill fill', 'grd-badge-radius-slider': 'Radius', 'grd-cell-bg': 'Cell fill', 'grd-cell-img-btn': 'Image',
    'grd-divider-color': 'Color', 'grd-divider-h': 'Weight', 'grd-divider-w-slider': 'Length', 'grd-line-gap-h': 'Spacer', 'grd-img-height': 'Height', 'grd-img-radius': 'Radius', 'grd-img-width-pct': 'Width' });
  T6_SPEC.ARIA_CHANGE.push({ sel: '#grd-cellall-bg-hex', attr: 'aria-label', from: '^모든 칸 배경색$', to: '^All cells fill$' });   // 같은 칸 aria(c36ed65dc · placeholder 짝 뒤 드러남)
  Object.assign(T6_SPEC.LABEL_TO, { 'grd-cellall-align': 'Horizontal', 'grd-cellall-valign': 'Vertical', 'grd-cellall-bg': 'Cell fill' });   // 모든 칸 줄 라벨 짧게(c36ed65dc · Horizontal·Vertical) · ★기대 바뀜(s0pos 96da7482d OG1 · 지디 OK · panel-section-gate G1 «절 제목 되풀이» 풀이) «Fill» → «Cell fill»
  T6_SPEC.TITLE_TO['모든 칸 테두리'] = 'All cells stroke';   // 하위 제목(c36ed65dc)
  if (UPDATE && fs.existsSync(GOLD('grid-panel'))) {
    const old = JSON.parse(fs.readFileSync(GOLD('grid-panel'), 'utf8'));
    const bad = await page.evaluate(({ old, got, S }) => {
      const parse = (h) => new DOMParser().parseFromString(`<div id="__r">${h}</div>`, 'text/html').getElementById('__r');
      const ph = (c) => {   // 뜻한 placeholder 바뀜은 «같은 토큰»으로 접는다 — 그 밖의 placeholder 는 글자 그대로 견준다
        const v = c.getAttribute('placeholder');
        const ch = S.PH_CHANGE.find(x => c.matches(x.sel) && v !== null && (new RegExp(x.from).test(v) || new RegExp(x.to).test(v)));
        return ch ? `«${ch.sel}»` : (v ?? '');
      };
      const ctrlKey = (c) => {
        const data = [...c.attributes].filter(a => a.name.startsWith('data-') && !['data-scope', 'data-grd-dim', 'data-lay-noslide'].includes(a.name) && !S.strokeStd.keyDrop.includes(a.name)).map(a => `${S.dataRename[a.name] || a.name}=${a.value}`).sort();
        const typ = (c.tagName === 'BUTTON' && c.closest(S.strokeStd.scope) && c.getAttribute('type') === 'button') ? '' : (c.getAttribute('type') || '');   // Stroke 부품 단추 = type=button 명시(뜻 같음)
        return JSON.stringify([c.tagName, c.id, typ, data, c.hasAttribute('checked'), (c.hasAttribute('disabled') || (S.s1AriaDis.ids.includes(c.id) && c.hasAttribute('readonly') && c.getAttribute('aria-disabled') === 'true')) && !c.hasAttribute('data-grd-dim'), c.getAttribute('value') ?? '', S.layAppStd.phDrop.includes(c.id) ? '' : ph(c)]);
      };
      const aria = (c) => Object.fromEntries([...c.attributes].filter(a => a.name.startsWith('aria-')).map(a => [a.name, a.value]));
      const rowKey = (l) => { const c = l.closest('.prop-row, .prop-color-row')?.querySelector('input,select,button,textarea'); if (!c) return null; if (c.id) return c.id; const d = [...c.attributes].find(a => a.name.startsWith('data-') && a.name !== 'data-scope'); return d ? d.name : null; };
      const subTitles = (r) => [...r.querySelectorAll('.prop-section-title')].filter(t => !t.closest('.prop-sec-head')).map(t => ({ text: [...t.childNodes].filter(n => n.nodeType === 3 || !n.matches?.('.ui-check')).map(n => n.textContent).join('').trim(),   /* ★기대 바뀜(check 이관 ②ⓒ) — 머리 체크 옆 «켜기» 글은 제목이 아니다(grid-block-bg B1 과 같은 자) */ n: t.closest('.prop-section').querySelectorAll('input,select,button,textarea').length }));
      const out = [];
      for (const k of Object.keys(old)) {
        const a = parse(old[k]), b = parse(got[k] || '');
        // ③ 컨트롤
        /* 짝짓기 — 같은 키끼리 문서 순서로(같은 키가 여럿이면 n 번째끼리). 짝마다 aria 를 견준다. */
        const pool = new Map();
        for (const c of b.querySelectorAll('input,select,button,textarea')) { if (S.added.includes(c.id) && !a.querySelector('#' + c.id)) continue; if (S.addedLater.some(x => x.id === c.id && x.states.includes(k)) && !a.querySelector('#' + c.id)) continue; const key = ctrlKey(c); if (!pool.has(key)) pool.set(key, []); pool.get(key).push(c); }
        for (const ca of a.querySelectorAll('input,select,button,textarea')) {
          const key = ctrlKey(ca), q = pool.get(key);
          if (!q || !q.length) { if (S.a6.goneIn.some((g) => ca.closest(g) && !b.querySelector(g))) continue; if (S.dataOwn.ids.includes(ca.id) && b.querySelector('#' + ca.id)) continue; if (ca.closest(S.pos13121.scope) && (S.pos13121.removedIds.includes(ca.id) || ca.hasAttribute('data-float-align') || ca.hasAttribute('data-align-text-chain'))) continue; if ((S.target13678.removedIds.includes(ca.id) || S.strokeStd.removedIds.includes(ca.id) || S.layAppStd.removedIds.includes(ca.id) || S.SWAP.some(x => x.from === ca.id && b.querySelector('#' + x.to))) && !b.querySelector('#' + ca.id)) continue; out.push(`${k} ③ 컨트롤 사라짐/바뀜 ${key}`); continue; }
          const cb = q.shift(), ab = aria(cb);
          const ariaOk = (n, v, w) => w != null && S.ARIA_CHANGE.some(x => x.attr === n && cb.matches(x.sel) && new RegExp(x.from).test(v) && new RegExp(x.to).test(w) && v.replace(new RegExp(x.from), '') === w.replace(new RegExp(x.to), ''));   // ★ARIA_CHANGE 명부만 받는다
          for (const [n, v] of Object.entries(aria(ca))) if (ab[n] !== v && !ariaOk(n, v, ab[n])) out.push(`${k} ③-aria ${key} ${n}: 「${v}」 → ${n in ab ? `「${ab[n]}」` : '(지워짐)'}`);
        }
        for (const [key, q] of pool) q.forEach((el) => { if (S.dataOwn.ids.includes(el.id)) return; if ((el.closest(S.pos13121.scope) && (el.hasAttribute('data-float-align') || el.hasAttribute('data-align-text-chain'))) || el.closest(S.a6.scope) || S.target13678.addedIds.includes(el.id) || (el.closest(S.target13678.scope) && /^grd-cellall-/.test(el.id)) || el.closest(S.strokeStd.scope) || el.closest(S.posFlow.scope) || el.closest(S.layAppStd.scope) || S.posHead.addedIds.includes(el.id) || S.pick343.addedIds.includes(el.id) || el.matches(S.gif12765.foldSel) || S.SWAP.some(x => x.to === el.id && a.querySelector('#' + x.from) && !b.querySelector('#' + x.from))) return; out.push(`${k} ③ 컨트롤 더해짐 ${key}`); });   // + Position P2 흐름 줄 범위 안   // Stroke 부품 범위 안 더함만 면제(밖은 그대로 거절 — plant 양성대조)
        if (S.added.some(id => !b.querySelector('#' + id))) out.push(`${k} ② «대상» 고르개가 없다`);
        // ④ 라벨
        /* ★기대 바뀜(현빈 261123 «온/오프 = 체크» · 태양 §2c) — 켬/끔 줄의 이름은 .prop-label 이 아니라 체크 옆 글(.ui-check-label)로 옮겼다 · 컨트롤(③)은 그대로 */
        const lb = new Map([...b.querySelectorAll('.prop-label, .ui-check-label')].map(l => [rowKey(l), l.textContent.trim()]));
        for (const id of S.s1Std.ids) { const t = b.querySelector('#' + id)?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent.trim(); if (t) lb.set(id, t); }
        for (const l of a.querySelectorAll('.prop-label')) { const key = rowKey(l); if (!key || S.a6.goneIn.some((g) => l.closest(g) && !b.querySelector(g)) || S.posHead.labelGone.includes(key) || S.align340.labelGone.includes(key) || l.closest(S.strokeStd.scope) || (S.strokeStd.labelGone.includes(key) && !b.querySelector('#' + key)) || (S.layAppStd.removedIds.includes(key) && !b.querySelector('#' + key)) || (key === 'grd-typo-color' && b.querySelector('#' + key)?.closest('[data-part="fill"]')) || (key === 'grd-cellpady-number' && b.querySelector('#' + key)?.closest('[data-part="layout"]'))) continue;   /* ★기대 바뀜(rpqa 공용 S2 g3#3 · 탑 261129) — 위아래 여백 손짠 «라벨 줄» → 표준 패딩 슬롯(상하만 · 이름 = 칸 aria-label «Padding» · 긴 뜻 = 감싼 title) — 그 칸이 Layout 부품 안으로 간 때만 */   /* ★표준 Fill F4: 글자색 «라벨 줄» → 표준 겹 줄(라벨 없음 · 이름 = 칸 aria-label) — 그 칸이 Fill 부품 안으로 간 때만 */   /* Stroke 부품 안 라벨은 stroke-std 가 잰다 — 팝오버 «점선 끝»·«꼭짓점» 줄은 첫 컨트롤 키(data-value)가 같아 짝이 엇갈린다(같은 골든끼리도 거짓 거절 · 실측) */ const want = S.LABEL_TO[key] || l.textContent.trim(); if (lb.get(key) !== want) out.push(`${k} ④ 라벨 ${key}: 「${l.textContent.trim()}」 → 「${lb.get(key)}」(기대 「${want}」)`); }
        // ⑤ 하위 제목
        const ta = subTitles(a).filter(t => !(t.text === 'Layout' || (t.text === 'Typography' && t.n === 0))).filter(t => ![...S.pick343.titleGone, S.target13678.titleGone].some(re => new RegExp(re).test(t.text))).map(t => t.text).filter(t => !S.SWAP.some(x => x.title === t && a.querySelector('#' + x.from) && !b.querySelector('#' + x.from) && b.querySelector('#' + x.to))).map(t => S.TITLE_TO[t] || t).sort();   // 순서는 틀이 정한다(SECTION_ORDER) — 집합만 견준다
        const tb = subTitles(b).map(t => t.text).sort();
        if (JSON.stringify(ta) !== JSON.stringify(tb)) out.push(`${k} ⑤ 하위 제목 ${JSON.stringify(ta)} → ${JSON.stringify(tb)}`);
        // ⑥ 힌트
        const ha = [...a.querySelectorAll('.prop-hint')].map(h => h.textContent.trim()).map(h => S.HINT_TO[h] || h), hb = [...b.querySelectorAll('.prop-hint')].map(h => h.textContent.trim());
        hb.filter(h => !ha.includes(h)).forEach(h => out.push(`${k} ⑥ 새 힌트 ${h}`));
        ha.filter(h => !hb.includes(h) && !S.HINT_GONE.some(re => new RegExp(re).test(h))).forEach(h => out.push(`${k} ⑥ 명부 밖 힌트가 빠졌다 ${h}`));
        if (hb.length > 2) out.push(`${k} ⑥ prop-hint ${hb.length} > 2`);
        if (!b.querySelector('[data-sec]')) out.push(`${k} ① data-sec 절 0`);
      }
      return out;
    }, { old, got, S: T6_SPEC });
    expect(bad, '★갱신 거절 — 옛 골든 → 새 산출의 차이가 U1 뜻한 꼴(①~⑥) 밖이다').toEqual([]);
  }
  golden('grid-panel', kbDeep(got), { guardDeletes: false });   // ★0.9.16 A 한→영(지디 261225 미리 GO · f8) — 지금 판 글에 되돌림 짝(koSweepBack) 걸고 골든과 견줌   // ⛔토막 지움 가드 대신 바로 위 U1 판정식(①~⑥)
});

// ─────────── T5r BT2 가 만들 위험 — editMessage 가 lines 를 지운다(지금 모양) ───────────
test('T5r editMessage{align} 가 메시지의 lines 를 «보존한다» (핀 d5fe9bb8 에선 빨강 = 유실 모양 증명 · C5 부터 초록)', async ({ page }) => {
  /* ★C5(BT2) 에서 test.fail 을 걷었다 — _normMsg·editMessage 가 lines 를 통과·병합한다. 이제 빨강 = 유실 재발. */
  await freshCanvas(page);
  const after = await page.evaluate(() => {
    window.addChatBlock({ messages: [{ text: 'a', align: 'left' }] });
    const b = document.querySelector('.chat-block');
    const m = JSON.parse(b.dataset.messages);
    m[0].lines = [{ type: 'h2', text: '제목' }, { type: 'body', text: 'a' }];
    b.dataset.messages = JSON.stringify(m);
    const res = window.updateChatBlock(b.id, { editMessage: { index: 0, align: 'right' } });
    return { ok: res && res.ok, msg: JSON.parse(b.dataset.messages)[0] };
  });
  expect(after.ok, '전제: 커밋은 성공했다').toBe(true);
  expect(after.msg.align, '전제: 고친 필드는 들어갔다').toBe('right');
  expect(after.msg.lines, 'lines 가 그대로 남는다').toEqual([{ type: 'h2', text: '제목' }, { type: 'body', text: 'a' }]);
});

/* s0b-281-nokey-save.dom.spec.js — S0-B 281 «키 없음 = 쓰기 0» 정식 시험(REVIEW-281-r1 F5 · 저자 _281-probe P1 을 굳힘 · 시험 손 ≠ 고친 손)
 *  옛 프로젝트 사본 셋(ULTRAPLAN-0914-FINAL §2-5)을 «사본의 사본»(testInfo 출력 폴더)으로 떠서:
 *   K0 [전제] 아이콘글(.itb-text)·말풍선(.tb-bubble) 글칸 ≥1 · 그 칸에 data-stroke-* 키 0(키 없는 판)
 *   K1 열기(applyProjectData) → 저장(serializeProject) = 옛 파일과 바이트 같음(저장 필드만 · 이름·시각 등 파일 머리는 저장 길 밖)
 *   K2 그 글칸 블럭마다 패널 열기(showTextProperties · 새 Stroke 절) → 닫기 → 저장 = K1 과 바이트 같음 · 글칸 data-stroke-* 0
 *   K3 양성대조 — 글칸 하나에 키 한 칸을 심으면 같은 자가 «다름»을 잡음
 *  사본 경로 = 이 맥 고정 사본(현빈 원본 아님) · 없으면 건너뜀(까닭 적음) · GOYA_281_OLD="이름=경로;…" 로 바꿀 수 있음 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { bootApp } = require('./_root-harness.js');

const H = os.homedir();
const OLD = process.env.GOYA_281_OLD
  ? process.env.GOYA_281_OLD.split(';').map((p) => p.split('='))
  : [
    ['0.9.11 저장본(11-12 · 아이콘글 2)', path.join(H, '.gd-work/mikasa-0911-out/quarantine-261112/proj_1794468613110.before22/proj.json')],
    ['0.9.13 저장본(12-08 18:40 · 아이콘글 1)', path.join(H, '.gd-work/run-13611/orig-copy/proj_history/1796722823672.json')],
    ['C8 무렵 저장본(12-09 · 말풍선 2 · 아이콘글 1)', path.join(H, '.gd-work/run-13611/orig-copy/proj.json')],
  ];
/* 바탕 판 열기→저장 sha256 — 옛 파일과 이미 다른 사본(열 때 고침 = 281 전부터)은 «바탕과 같음»으로 잰다 · 이름 = OLD 첫 칸
   ★기대 바뀜(#324 · 지디 판 · f7 f82f540eb — 저장본에 섹션 툴바 0) — sha = «툴바 뺀» 열기→저장(pages[].canvas 의 .section-toolbar 걷고 같은 템플릿으로 다시 씀) · 바탕 = train 01ebcfe16(#324 앞 · 툴바 든 판)
   옛 값(56538599c 날 바이트 · 지혜맥 r2) fb81f2b9f79bcb9e349e6ad2314141df48e2e0e5b69e7969aac60d3c9ac15bec — 그 판은 툴바가 들어 이제 자가 아님 */
const BASE_RT = process.env.GOYA_281_BASE_RT ? JSON.parse(process.env.GOYA_281_BASE_RT) : {
  /* 지혜맥 r2 실측 — 바탕 56538599c 와 281 판 c35b481dd 열기→저장 sha 같음 · 파일과 다른 까닭 = 열 때 옛 꼴 고침(.row 껍데기 걷기 · 섹션 도구줄 새 마크업) = 281 전부터 */
  '0.9.11 저장본(11-12 · 아이콘글 2)': '068716be42c41ec22911931a320febfce082ea9651b3b81c156f7a62223bb651',
};
const SAVE_KEYS = ['version', 'currentPageId', 'pages', 'checklistItems', 'checklistSections', 'imageGallery', 'assetsTree'];   // = save-load.js serializeProject 이 쓰는 필드

for (const [name, src] of OLD) {
  test(`281 K ${name} — 열기·패널·저장 = 바이트 같음 · 키 없음 = 쓰기 0`, async ({ page }, testInfo) => {
    test.skip(!fs.existsSync(src), `사본 없음: ${src}`);
    test.setTimeout(120000);
    const copy = testInfo.outputPath('proj.json');   // 사본의 사본
    fs.mkdirSync(path.dirname(copy), { recursive: true }); fs.copyFileSync(src, copy);
    const data = JSON.parse(fs.readFileSync(copy, 'utf8'));
    const want = JSON.stringify(Object.fromEntries(SAVE_KEYS.map((k) => [k, k === 'checklistItems' || k === 'checklistSections' || k === 'imageGallery' || k === 'assetsTree' ? (data[k] || []) : data[k]])));
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const r = await page.evaluate(async ({ data, want }) => {
      const tick = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      /* 안착(281 몫 아님 · 08db7ab63 1/7 · 수지 f48367270 workers 4 흔들 · 단발 5/5) — 라이너 min-height 86→87 = 열 때 글 프레임 올림(overlay-handles.js liftCroppedTextFramesOnOpen)이
         그 문서 글꼴이 덜 그려진 때 한 번 재고 박는 것 → ⑴ 한 번 열어 글꼴을 부름 · fonts.ready · ⑵ 같은 저장 두 번(한 틱 사이)까지 · ⑶ 새 사본으로 다시 엶(글꼴 다 온 판) · ⑷ 다시 같은 저장 두 번 · 고정 대기 0 · 300 틱 넘으면 그대로(K1 이 잡음) */
      const settle = async () => { await document.fonts.ready; let prev = window.serializeProject(); for (let i = 0; i < 300; i++) { await tick(); const cur = window.serializeProject(); if (cur === prev) return; prev = cur; } };
      await window.applyProjectData(JSON.parse(JSON.stringify(data))); await settle();
      await window.applyProjectData(JSON.parse(JSON.stringify(data))); await settle();
      const cells = () => [...document.querySelectorAll('#canvas .itb-text, #canvas .tb-bubble')];
      const keyed = (e) => [...e.attributes].some((a) => a.name.startsWith('data-stroke-'));
      const n = cells().length, keyed0 = cells().filter(keyed).length;
      const s0 = window.serializeProject();
      let opened = 0, sec = 0;
      for (const c of cells()) {
        const b = c.closest('.icon-text-block, .text-block'); if (!b) continue;
        window.deselectAll?.(); b.classList.add('selected'); window.showTextProperties(b); await tick();
        opened++; if (document.getElementById('txt-stroke-section')) sec++;
        window.deselectAll?.(); await tick();
      }
      const s1 = window.serializeProject(), keyed1 = cells().filter(keyed).length;
      /* K3 양성대조 — 키 한 칸 심기 → 같은 자가 다름을 잡나 */
      const c0 = cells()[0]; c0.setAttribute('data-stroke-on', '1');
      const s2 = window.serializeProject(); c0.removeAttribute('data-stroke-on');
      /* ★기대 바뀜(#324 · 지디 판 · f7 f82f540eb — 저장본에 섹션 툴바 0) — 툴바 뺀 자: 두 쪽 다 같은 템플릿으로 다시 써서 견줌(한쪽만 다시 쓰면 바이트가 갈림) */
      const T = document.createElement('template');
      const stripJ = (str) => { const o = JSON.parse(str); let k = 0; (o.pages || []).forEach((p) => { if (typeof p.canvas !== 'string') return; T.innerHTML = p.canvas; const tb = T.content.querySelectorAll('.section-toolbar'); k += tb.length; tb.forEach((e) => e.remove()); p.canvas = T.innerHTML; }); return { s: JSON.stringify(o), k }; };
      const W = stripJ(want), S0 = stripJ(s0);
      return { n, keyed0, opened, sec, keyed1, s0, s1, s2same: s2 === s0, s0Strip: S0.s, wantStrip: W.s, tbOut: S0.k, tbWant: W.k, s2stripSame: stripJ(s2).s === S0.s };
    }, { data, want });
    expect(r.n, 'K0 [전제] 아이콘글·말풍선 글칸 ≥1').toBeGreaterThan(0);
    expect(r.keyed0, 'K0 [전제] 키 없는 판(글칸 data-stroke-* 0)').toBe(0);
    const sha = crypto.createHash('sha256').update(r.s0Strip).digest('hex');
    fs.writeFileSync(testInfo.outputPath('roundtrip.json'), r.s0); console.log(`[281 rt] ${name}=${sha} · file=${r.s0Strip === r.wantStrip} · tb ${r.tbWant}→${r.tbOut} · len ${want.length}→${r.s0.length}`);
    /* ★기대 바뀜(#324 · 지디 판 · f7 f82f540eb — 저장본에 섹션 툴바 0) — 옛 «날 바이트 같음» → «툴바 마크업만 빠지고 나머지 바이트 같음» */
    expect(r.tbOut, 'K1a 열기→저장 = 섹션 툴바 마크업 0(#324)').toBe(0);
    expect(r.s0Strip === r.wantStrip || BASE_RT[name] === sha, `K1 열기→저장 = 옛 파일 바이트(툴바 뺀 · 저장 필드) 또는 바탕 판 열기→저장(툴바 뺀)과 같음 · 툴바 ${r.tbWant}→${r.tbOut} · 길이 ${want.length}→${r.s0.length} · sha ${sha.slice(0, 12)}`).toBe(true);
    expect(r.s2stripSame, 'K3b 양성대조 — 툴바 뺀 자도 키 한 칸 심으면 다름을 잡음').toBe(false);
    expect(r.opened, 'K2 [전제] 글칸 블럭 패널 다 엶').toBe(r.n);
    expect(r.sec, 'K2 [전제] 연 패널마다 새 Stroke 절 있음(281)').toBe(r.n);
    expect(r.s1 === r.s0, 'K2 패널 열고 닫은 뒤 저장 = 바이트 같음(쓰기 0)').toBe(true);
    expect(r.keyed1, 'K2 글칸 data-stroke-* 0').toBe(0);
    expect(r.s2same, 'K3 양성대조 — 키 한 칸 심으면 자가 다름을 잡음').toBe(false);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

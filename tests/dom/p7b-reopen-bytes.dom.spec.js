/* p7b-reopen-bytes.dom.spec.js — P7 ⓑ 고침(3c3452777 · banner02·comparison 자유 프레임 직속 굳힌 px 폭) merge 문: 옛 사본 셋 열기 → 저장 = 바이트 대조(지디 · 대성 261210) · 시험 = 샤샤 · 고침 = 네갭
 *   회귀 막음: 열기 rebind 가 굳힌 px 를 100% 로 되돌림 · 음성 = 612edbddf 빨강 2(free·deep2) · 3c3452777 초록 3(인텔 261210 23:50)
 *   사본 = 넣고 그린 뒤 저장(사람이 ⑦ 판에서 넣고 저장한 파일 꼴) — P7_DIR/<이름>.json 이 있으면 그것(옛 판에서 만든 사본) · 없으면 이 판에서 그 자리에서 만듦
 *   P7_MAKE=1 = 사본 셋만 만들어 P7_DIR 에 씀(옛 판 사본을 새 판에 열 때)
 *     free  = 자유 프레임(780) 직속 banner02·comparison(⑦ 로 px 굳음 — [전제] 파일 안 폭 px)
 *     deep2 = 프레임 780 > 프레임 640 직속 같은 둘(px 굳음 [전제])
 *     plain = 섹션 직속 같은 둘 + stack 프레임 안 글 · 자유 프레임 안 글(px 갈래 안 탐 · 대조군)
 *   P7_MAKE 없음 = 그 셋을 진짜 열기 길(applyProjectData · _t904-judge judgeOpen 꼴)로 열고 바로 serializeProject → 페이지 canvas 바이트 = 파일 바이트
 *     · 결과 P7_DIR/open-<P7_TAG>-<이름>.json(같음 여부 · 구조 차이 전부 · 무른 차이(draggable · t9-05 FINDINGS) 따로)
 *     · 단언 = 굳은 차이 0(무른 draggable 은 셈만 · 날 바이트 같음 여부는 기록)
 * ⛔고정 대기 0 · 공유 하네스 손 0 */
const fs = require('fs'); const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
const { planOf } = require('./_t904-plan.js');
const J = require('./_t904-judge.js');
const DIR = process.env.P7_DIR || path.join(__dirname, '..', '..', 'test-results', 'p7b');
const TAG = process.env.P7_TAG || 'here';
const NAMES = ['free', 'deep2', 'plain'];
const kinds = planOf(ROOT).kinds.filter((k) => ['banner02-block', 'comparison-block'].includes(k.cls));

/* 사본 하나 만들기 — 넣고 그린 뒤 serializeProject · [전제] free·deep2 파일 안 폭 px */
async function makeCopy(page, name) {
  expect(kinds.map((k) => [k.cls, !!k.entry]), '[전제] 두 종 입구').toEqual([['banner02-block', true], ['comparison-block', true]]);
  await bootApp(page);
  const r = await page.evaluate(async ({ name, kinds, FR }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop();
    const add = (par, w, h) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par; const b = new Set(sec.querySelectorAll(FR)); window.addFrameBlock(); const f = [...sec.querySelectorAll(FR)].find((x) => !b.has(x)); window.updateFrameBlock(f.id, { width: w, height: h }); window._activeFrame = null; return f; };
    const into = async (host, fn) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = host; await fn(); window._activeFrame = null; };
    let host = null;
    if (name !== 'plain') { host = add(null, 780, 900); if (name === 'deep2') host = add(host, 640, 600); }
    const ids = [];
    for (const k of kinds) { const b = new Set(sec.querySelectorAll('.' + k.cls)); await into(host, () => window[k.entry]()); const el = [...sec.querySelectorAll('.' + k.cls)].find((x) => !b.has(x)); if (!el) return { err: k.cls + ' 넣기 실패' }; el.id = el.id || 'p7_' + k.cls; ids.push(el.id); }
    if (name === 'plain') { const s = add(null, 600, 400); await into(s, () => window.addTextBlock('body')); window.__convertFreeLayoutToStack(s); const f = add(null, 600, 400); await into(f, () => window.addTextBlock('body')); }
    window.deselectAll(); window.clearHistory?.();
    return { ids, hostFree: host ? !!host.dataset.freeLayout : null };
  }, { name, kinds, FR: J.FR });
  /* 저장은 그린 뒤(scale·높이가 앉은 뒤 = autoSave 1.5s 뒤 파일 꼴) — 넣은 바로 그 틱에 찍으면 열기 첫 그리기 차이(height·transform scale)가 사본 탓으로 섞임(23:49 첫 판 · plain 대조군에도 남) */
  await J.settle(page); await J.settle(page);
  if (!r.err) Object.assign(r, await page.evaluate((ids) => { const file = window.serializeProject(); const d = JSON.parse(file); const p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
    const doc = new DOMParser().parseFromString('<div>' + p.canvas + '</div>', 'text/html'); return { file, widths: ids.map((id) => doc.getElementById(id)?.style.width ?? null) }; }, r.ids));
  expect(r.err ?? null, `[전제] ${name} 차림`).toBe(null);
  if (name !== 'plain') expect({ free: r.hostFree, px: r.widths.every((w) => /^\d+(\.\d+)?px$/.test(w || '')) }, `[전제] ${name} 파일 안 폭 px(⑦ 굳힘) ${JSON.stringify(r.widths)}`).toEqual({ free: true, px: true });
  return r.file;
}
if (process.env.P7_MAKE) test('옛 사본 셋 만들기(넣고 그린 뒤 저장)', async ({ page }) => {
  fs.mkdirSync(DIR, { recursive: true });
  for (const name of NAMES) fs.writeFileSync(path.join(DIR, name + '.json'), await makeCopy(page, name));
});

if (!process.env.P7_MAKE) for (const name of NAMES) test(`열기 → 저장 바이트 = 파일 — ${name}`, async ({ page }) => {
  const f0 = path.join(DIR, name + '.json');
  const file = fs.existsSync(f0) ? fs.readFileSync(f0, 'utf8') : await makeCopy(page, name);
  await bootApp(page);
  await page.evaluate(async (f) => { document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(f)); window.clearHistory?.(); }, file); await J.settle(page);
  const canvasOf = (s) => { const d = JSON.parse(s); return (d.pages.find((x) => x.id === d.currentPageId) || d.pages[0]).canvas; };
  const a = canvasOf(file), b = canvasOf(await page.evaluate(() => window.serializeProject()));
  /* J.cmp 는 무른 attr:draggable 을 굳은 차이에서 뺌(_t904-judge SOFT) — 근거 = _t904-plan FINDINGS t9-05 «넣은 직후 draggable=false · 왕복 뒤 없음»(18종 · 고침과 무관 · 612·3c34 둘 다 2) · 셈은 out.soft 로 남김 */
  const v = await J.cmp(page, a, b);
  const out = { tag: TAG, name, same: a === b, hard: v.diffs, soft: v.soft, len: [a.length, b.length] };
  fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, `open-${TAG}-${name}.json`), JSON.stringify(out, null, 1));
  expect(v.diffs.map((d) => `${d.kind} ${d.path || ''} ${String(d.a).slice(0, 80)} → ${String(d.b).slice(0, 80)}`), `${name} 열기→저장 굳은 차이 0(날 바이트 같음 ${a === b} · 무른 ${v.soft})`).toEqual([]);
});

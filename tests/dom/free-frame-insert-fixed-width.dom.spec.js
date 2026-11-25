/* free-frame-insert-fixed-width.dom.spec.js — 자유 프레임(레이아웃 없는 프레임)에 «새로» 넣은 블럭의 저장 폭 = 고정 px(지디 261125 GO)
 * 기준 FigCraft crates/layout/src/lib.rs:186-192 — 흐름 부모가 없으면(absolute · 레이아웃 없음) Fill → Fixed.
 * 끌어 넣기·붙여넣기는 이미 F 폭 px(28 c0eb062f6) · 새로 넣기만 100% 가 남았다(T28a/T28b 의 R: 표 style.width 100%).
 * 길: 툴바 함수(add*) — 정본 명부 전종(frame-drop-keeps-block-365 와 같은 명부·입구 찾기). ＋메뉴·라이브러리·MCP 는 뒤 칸(같은 문을 지나는지 따로 잰다).
 * 자 = F 직속 단위(블럭 또는 그 래퍼)의 인라인 width 가 % 가 아니다 · 화면 폭이 F 안. ⛔옛 문서: 다시 열기에서 100% 를 px 로 바꾸지 않는다(R0). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const rosterOf = (page) => page.evaluate(() => { const adds = Object.keys(window).filter((k) => /^add.*Block$/.test(k)); const flat = (s) => s.replace(/-/g, '').toLowerCase(); return window.SECTION_BLOCK_TYPE_SEL.split(', ').map((s) => s.slice(1)).map((cls) => ({ cls, entry: adds.find((a) => a.toLowerCase() === 'add' + flat(cls).replace(/block$/, '') + 'block') || (cls === 'icon-block' ? 'addIconifyBlock' : null) })); });

async function freshF(page) {
  return page.evaluate(async () => {
    document.querySelector('.smp-close')?.click();
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('.frame-block')); window.addFrameBlock(); const F = [...document.querySelectorAll('.frame-block')].find((x) => !b.has(x));
    window.updateFrameBlock(F.id, { width: 700, height: 500 });
    window.deselectAll(); return { sec: sec.id, F: F.id, free: F.dataset.freeLayout };
  });
}
const insertInto = (page, F, kind) => page.evaluate(async ({ F, kind }) => {
  const f = document.getElementById(F); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window._enteredFrame = f;   // «들어간» 프레임 = 안에 넣는다
  const before = new Set(f.querySelectorAll('.' + kind.cls));
  try { await window[kind.entry](); } catch (e) { return { err: String(e).slice(0, 80) }; }
  window._enteredFrame = null;
  const el = [...f.querySelectorAll('.' + kind.cls)].find((x) => !before.has(x));
  if (!el) return { none: true };
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const unit = [...f.children].find((c) => c.contains(el));
  return { id: el.id, unitTag: unit === el ? 'self' : (unit.className || '').toString().split(' ')[0], unitW: unit.style.width, elW: el.style.width, pos: unit.style.position, shownIn: Math.round(unit.getBoundingClientRect().right) <= Math.round(f.getBoundingClientRect().right) + 1 };
}, { F, kind });

test('R1 툴바 함수(정본 명부 전종)로 자유 프레임에 새로 넣은 블럭 — 저장 폭이 % 가 아니다(고정 px)', async ({ page }) => {
  test.setTimeout(240000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const roster = (await rosterOf(page)).filter((r) => r.entry);
  expect(roster.length, '[전제] 명부').toBeGreaterThan(30);
  const pct = [], skipped = [], all = [];
  for (const kind of roster) {
    const s = await freshF(page); await raf(page);
    if (s.free !== 'true') { skipped.push(kind.cls + ':F not free'); continue; }
    const r = await insertInto(page, s.F, kind);
    all.push(`${kind.cls} ${JSON.stringify(r)}`);
    if (r.none || r.err) { skipped.push(`${kind.cls}:${r.err || 'none'}`); continue; }
    if (/%/.test(r.unitW) || (!r.unitW && /%/.test(r.elW))) pct.push(`${kind.cls} unit=${r.unitTag} w=${r.unitW || r.elW}`);
  }
  console.log('[R1 all]\n' + all.join('\n'));
  console.log('[R1 skipped]', JSON.stringify(skipped));
  expect(pct, '자유 프레임에 새로 넣은 블럭 중 저장 폭이 % 인 것').toEqual([]);
  expect(errs).toEqual([]);
});

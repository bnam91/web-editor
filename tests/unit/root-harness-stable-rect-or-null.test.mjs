/* U-STABLE-RECT-OR-NULL — 98 셋째: tests/dom/_root-harness.js waitStableRectOrNull(«없으면 null» 판 · 멈춤 판정은 waitStableRect 와 한 정의).
 *   가짜 page(evaluate = 잴 때마다 차례로 사각형 · waitForTimeout = 셈만) 로 판정 고리만 잰다.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { waitStableRect, waitStableRectOrNull, settledRect } = createRequire(import.meta.url)('../dom/_root-harness.js');
const R = (left, top, width = 100, height = 50) => ({ left, top, width, height });
function fakePage(seq) {
  let i = 0; const page = { reads: 0, waits: 0, scrolls: 0 };
  page.evaluate = async (fn, arg) => { if (typeof arg?.[0] === 'string' && String(fn).includes('scrollIntoView')) { page.scrolls++; return; } page.reads++; return seq[Math.min(i++, seq.length - 1)]; };
  page.waitForTimeout = async () => { page.waits++; };
  return page;
}

test('S1 없음 → 첫 잼에서 바로 null (기다림 0)', async () => {
  const p = fakePage([null]);
  assert.equal(await waitStableRectOrNull(p, '#x'), null);
  assert.deepEqual([p.reads, p.waits], [1, 0]);
});
test('S2 있음 → 멈춘 rect (cx·cy 포함 · waitStableRect 와 같은 값)', async () => {
  const want = { ...R(10, 20), cx: 60, cy: 45 };
  assert.deepEqual(await waitStableRectOrNull(fakePage([R(10, 20)]), '#x'), want);
  assert.deepEqual(await waitStableRect(fakePage([R(10, 20)]), '#x'), want);
});
test('S3 늦은 배치 → 움직이는 동안 안 돌려주고 멈춘 값', async () => {
  const p = fakePage([R(0, 0), R(72, -40), R(72, 300), R(72, 300)]);
  assert.deepEqual(await waitStableRectOrNull(p, '#x'), { ...R(72, 300), cx: 122, cy: 325 });
  assert.equal(p.reads, 4);
});
test('S4 [대조] waitStableRect 는 없으면 기다리다 던짐(바뀜 0) · 기다리던 중 사라지면 OrNull = null', async () => {
  await assert.rejects(waitStableRect(fakePage([null]), '#x', { tries: 3 }), /멈추지 않았다/);
  assert.equal(await waitStableRectOrNull(fakePage([R(0, 0), R(5, 0), null]), '#x'), null);
});
test('S5 settledRect orNull — 없으면 null · 스크롤 0', async () => {
  const p = fakePage([null]);
  assert.equal(await settledRect(p, '#x', { orNull: true }), null);
  assert.equal(p.scrolls, 0);
});

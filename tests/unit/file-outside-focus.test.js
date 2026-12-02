/* file-outside-focus — FILE-OUTSIDE-NOTIFY-TIMING-01(현빈 11556 «(나)» · 지디 261201) main 쪽: 앱으로 돌아올 때 렌더러가 묻는 «밖에서 바뀌었나»(projects:outside-check).
 * 자: 진짜 main 핸들러(_ipc-harness · 임시 userData). 렌더러(창 focus → 평소 저장 → 상자) = DOM file-outside-focus.
 * Q1 열며 읽은 뒤 그대로 → changed false
 * Q2 밖에서 바뀜 → changed true · 묻기는 쓰기 0(파일 = 밖의 판 그대로) · 묻기 뒤 저장도 여전히 거절(도장을 «새 바탕»으로 안 바꿈)
 * Q3 같은 내용을 밖이 다시 씀(iCloud 꼴) → changed false(거짓 경보 0 · 저장 직전 비교와 같은 자)
 * Q4 이번 실행에 안 읽은(도장 없는) 프로젝트 · 없는 id → changed false
 * Q5 (리뷰 53-r1 ①) 바뀜이면 파일 도장(stamp)을 준다 — 밖이 «또» 쓰면 도장이 다르다(렌더러 «나중에» 가 같은 판을 다시 안 묻는 자)
 * 양성대조: 핸들러가 없는 판(train 바닥) → Q1~Q4 빨강(invoke 거절).
 */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { loadMain } = require('./_ipc-harness');

const H = loadMain();
H.stub.BrowserWindow.getAllWindows = () => [{ webContents: { executeJavaScript: async () => {} } }];
const sec = (k, t) => `<div class="section-block" id="sec_${k}" data-section="1"><div class="section-inner"><div class="text-block" id="tb_${k}"><p>${t}</p></div></div></div>`;
const proj = (id, tag) => ({ id, name: id, version: 2, currentPageId: 'page_1', pages: [{ id: 'page_1', name: 'P', canvas: sec('a', tag + ' 머리') + sec('b', tag + ' 끝') }] });
let n = 0;
const P = (id) => path.join(H.projectsDir, id, 'proj.json');
const outside = (id, text) => { const t = P(id) + '.ext'; fs.writeFileSync(t, text); fs.renameSync(t, P(id)); };
async function saved(open = true) {
  const id = 'proj_' + (9900 + n++);
  assert.equal((await H.invoke('projects:save', proj(id, '처음'))).ok, true);
  if (open) assert.ok(await H.invoke('projects:load', id, { open: true }), '[전제] 열며 읽음');
  return id;
}
const check = (id) => H.invoke('projects:outside-check', { projectId: id });

test('Q1 열며 읽은 뒤 그대로 → changed false', async () => {
  const id = await saved();
  assert.deepEqual(await check(id), { ok: true, changed: false });
});
test('Q2 밖에서 바뀜 → changed true · 쓰기 0 · 뒤 저장도 거절', async () => {
  const id = await saved();
  outside(id, JSON.stringify(proj(id, '밖')));
  const before = fs.readFileSync(P(id), 'utf8');
  const r1 = await check(id), r2 = await check(id);
  assert.deepEqual([r1.ok, r1.changed, typeof r1.stamp], [true, true, 'string']);
  assert.deepEqual(r2, r1, '두 번 물어도 같다(묻기가 도장을 안 바꾼다 · 파일 도장도 같다)');
  assert.equal(fs.readFileSync(P(id), 'utf8'), before, '★묻기가 파일을 썼다');
  const r = await H.invoke('projects:save', proj(id, '내편집'));
  assert.deepEqual([r.ok, r.reason], [false, 'changed_outside'], '★묻기 뒤 저장이 밖의 판을 덮었다');
});
test('Q3 같은 내용을 밖이 다시 씀 → changed false', async () => {
  const id = await saved();
  outside(id, fs.readFileSync(P(id), 'utf8'));
  assert.deepEqual(await check(id), { ok: true, changed: false });
});
test('Q4 도장 없는 프로젝트 · 없는 id → changed false', async () => {
  const id = 'proj_' + (9900 + n++);   // 이번 실행에 저장·열기 0 — save 도 도장을 찍으므로 saved() 를 쓰면 «도장 없음»이 아니다
  fs.mkdirSync(path.dirname(P(id)), { recursive: true });
  outside(id, JSON.stringify(proj(id, '밖')));
  assert.deepEqual(await check(id), { ok: true, changed: false });
  assert.deepEqual(await check('proj_none_9999'), { ok: true, changed: false });
});
test('Q5 바뀜 = 도장 · 밖이 또 쓰면 다른 도장', async () => {
  const id = await saved();
  outside(id, JSON.stringify(proj(id, '밖')));
  const a = await check(id);
  outside(id, JSON.stringify(proj(id, '밖이 또 · 길이도 다름')));
  const b = await check(id);
  assert.deepEqual([a.changed, b.changed], [true, true]);
  assert.ok(a.stamp && b.stamp && a.stamp !== b.stamp, `★도장이 같다 ${a.stamp} ${b.stamp}`);
});

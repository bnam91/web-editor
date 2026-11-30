/* file-outside-keepmine-name — 0.9.14 FILE-OUTSIDE-KEEPMINE-NAME-01(미카사 재채점 23 곁 · 지디 261130 11505 기준 = ⓐ)
 * «내 것으로 저장»(밖에서 바뀐 파일 상자) = 내 판을 통째로 지킴 → 파일 이름도 화면(내) 이름. 옛: 본문은 내 판인데 이름은 밖의 이름이 남았다
 *   (main.js _guardProjectName · 340 A «있는 파일 이름은 저장으로 안 바뀜 · rename 표식으로만»).
 * 자: 진짜 main 핸들러(_ipc-harness · 임시 userData — 현빈 저장본 무접촉 · 사본만). 렌더러 상자 = DOM file-changed-outside D4.
 * K1 [양성] 비동기 «내 것으로 저장»(이름 = 화면 이름을 실어 옴 — 렌더러가 탭 이름을 싣는 길은 DOM file-changed-outside D9) = 이름도 내 것
 * K2 [지킴] 동기 저장(종료·새로고침 길)은 앱이 _overOutside 를 안 싣는다(save-load 두 동기 길) — 표식 없는 동기 저장 = 거절 · 이름·본문 밖 것 그대로(적대 리뷰 1 M1)
 * K3 [지킴] 그 뒤 평소 저장(묵은 이름)은 340 A 그대로 = 내 이름 지킴(표식이 다음 저장으로 안 샌다)
 * (K4·K5 는 고침 없이도 초록 — 지킴이지 고침 근거 아님 · 적대 리뷰 1 L1)
 * K4 [지킴] 밖에서 안 바뀌었는데 _overOutside 가 붙어 온 저장 = 340 A 그대로(이름 안 바뀜)
 * K5 [지킴] «내 것»인데 밖의 판 핀을 못 남김 = 안 덮음 · 이름도 밖의 것 그대로
 * K6 [지킴] 표식은 파일에 안 남는다(Symbol) · 밖의 판(이름 포함)은 버전 기록 핀 outside-theirs 에 */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { loadMain } = require('./_ipc-harness');

const H = loadMain();
H.stub.BrowserWindow.getAllWindows = () => [{ webContents: { executeJavaScript: async () => {} } }];
const SS = require(path.join(__dirname, '../../main/project-store/snapshot-store.js'));
const sec = (k, t) => `<div class="section-block" id="sec_${k}" data-section="1"><div class="section-inner"><div class="text-block" id="tb_${k}"><p>${t}</p></div></div></div>`;
const proj = (id, tag, name) => ({ id, name, version: 2, currentPageId: 'page_1', pages: [{ id: 'page_1', name: 'P', canvas: sec('a', tag + ' 머리') + sec('b', tag + ' 끝') }] });
let n = 0;
const P = (id) => path.join(H.projectsDir, id, 'proj.json');
const disk = (id) => JSON.parse(fs.readFileSync(P(id), 'utf8'));
const pins = (id) => SS._internal.readPins(H.projectsDir, id);
const histHas = (id, re) => { const h = path.join(H.projectsDir, id, 'proj_history'); return fs.existsSync(h) && fs.readdirSync(h).some((f) => /^\d+\.json$/.test(f) && re.test(fs.readFileSync(path.join(h, f), 'utf8'))); };
const outside = (id, obj) => { const t = P(id) + '.ext'; fs.writeFileSync(t, JSON.stringify(obj)); fs.renameSync(t, P(id)); };
async function opened() {
  const id = 'proj_' + (9900 + n++);
  assert.equal((await H.invoke('projects:save', proj(id, '처음', '내이름'))).ok, true);
  assert.ok(await H.invoke('projects:load', id, { open: true }), '[전제] 열며 읽음');
  return id;
}
async function outsideRenamed() {
  const id = await opened();
  outside(id, proj(id, '밖', '밖이름'));
  assert.equal((await H.invoke('projects:save', proj(id, '내편집', '내이름'))).reason, 'changed_outside', '[전제] 거절');
  return id;
}

test('K1 [양성] 비동기 «내 것으로 저장» = 본문·이름 둘 다 내 것', async () => {
  const id = await outsideRenamed();
  const r = await H.invoke('projects:save', { ...proj(id, '내편집', '내이름'), _overOutside: true });
  assert.equal(r.ok, true, JSON.stringify(r));
  const d = disk(id);
  assert.match(JSON.stringify(d.pages), /내편집 머리/, '[전제] 본문 = 내 판');
  assert.equal(d.name, '내이름', '★이름이 밖의 것으로 남았다');
});

test('K2 [지킴] 동기 저장(표식 없음 = 앱이 쓰는 꼴) = 거절 · 이름·본문 밖 것 그대로', async () => {
  const id = await outsideRenamed();
  const r = H.invokeSync('projects:save-sync', null, proj(id, '내편집', '내이름'));
  assert.deepEqual([r.ok, r.reason], [false, 'changed_outside']);
  assert.equal(disk(id).name, '밖이름');
  assert.match(JSON.stringify(disk(id).pages), /밖 머리/);
});

test('K3 [지킴] 그 뒤 평소 저장(묵은 이름) = 340 A 그대로 내 이름', async () => {
  const id = await outsideRenamed();
  assert.equal((await H.invoke('projects:save', { ...proj(id, '내편집', '내이름'), _overOutside: true })).ok, true);
  assert.equal((await H.invoke('projects:save', proj(id, '다음', '묵은이름'))).ok, true);
  assert.equal(disk(id).name, '내이름', '★표식이 다음 저장으로 샜다(묵은 이름이 덮음)');
});

test('K4 [지킴] 밖에서 안 바뀐 저장에 _overOutside 가 붙어 와도 = 340 A 그대로(이름 안 바뀜)', async () => {
  const id = await opened();
  assert.equal((await H.invoke('projects:save', { ...proj(id, '내편집', '딴이름'), _overOutside: true })).ok, true);
  assert.equal(disk(id).name, '내이름', '★밖 변경 없는데 이름이 바뀌었다');
});

test('K5 [지킴] «내 것»인데 밖의 판 핀을 못 남김 = 안 덮음 · 이름도 밖의 것', async () => {
  const id = await outsideRenamed();
  const real = SS.writeSnapshot;
  SS.writeSnapshot = (d, pid, data, o) => (o && o.reason === 'outside-theirs' ? { ok: false, skipped: 'write_failed' } : real(d, pid, data, o));
  try {
    const r = await H.invoke('projects:save', { ...proj(id, '내편집', '내이름'), _overOutside: true });
    assert.deepEqual([r.ok, r.reason], [false, 'changed_outside']);
    assert.equal(disk(id).name, '밖이름');
    assert.match(JSON.stringify(disk(id).pages), /밖 머리/);
  } finally { SS.writeSnapshot = real; }
});

test('K6 [지킴] 표식은 파일에 없음 · 밖의 판(이름 포함)은 버전 기록 핀 outside-theirs', async () => {
  const id = await outsideRenamed();
  assert.equal((await H.invoke('projects:save', { ...proj(id, '내편집', '내이름'), _overOutside: true })).ok, true);
  const raw = fs.readFileSync(P(id), 'utf8');
  assert.equal(/renameIntent|_overOutside/.test(raw), false, '표식이 파일에 들어갔다');
  assert.ok(Object.values(pins(id)).includes('outside-theirs'), '밖의 판 핀');
  assert.ok(histHas(id, /밖이름/), '★밖의 이름이 어디에도 안 남았다');
});

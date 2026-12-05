/* claude-md-no-dev-home.test.mjs — PACKAGED-DEV-HOME-PATHS-01(지디 261205 · 쟝)
 *   배포본(asar)에 실리는 main/claude-pm/template-generator.mjs 가 사용자 프로젝트용 CLAUDE.md 에 «개발 맥 홈 경로»를 쓰던 것.
 *   286 dry(열차 659ab22df · electron-builder FileMatcher 694 목록): docs/ · _context/ · 뿌리 CLAUDE.md 는 배포에 0 → 가리킬 상대 경로 없음 → 줄째 뺌.
 *   H1 renderClaudeMd 글에 /Users/ · /home/ · C:\Users\ 0 · 옛 «Reference Docs» 줄(web-editor/docs …) 0
 *   H2 생성 기능 회귀 0 — 절 머리(Project Resources · MCP · Sections · Progress) · meta 값(제목·섹션·진행)이 그대로 글에 실림
 *   H3 generateFolder(임시 폴더) → CLAUDE.md · project.meta.json · NOTES.md · .mcp.json 생김 · CLAUDE.md 에 홈 경로 0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');   // 임시 폴더 = 공용 자가 만들고 치움(tmproot-sole-owner · 인텔 T6)
const G = await import(pathToFileURL(path.join(ROOT, 'main/claude-pm/template-generator.mjs')).href);
const HOME = /\/Users\/|\/home\/[a-z]|C:\\Users\\/;
const META = { title: '시험 프로젝트', id: 'proj_t', sections: [{ name: 'Hook' }, { name: 'Main' }], progress: { hook: 'done', main: 'pending', detail: 'pending', cta: 'pending' }, decisions: [], history: [] };

test('H1 renderClaudeMd 글에 개발 맥 홈 경로 0 · 옛 Reference Docs 줄 0', () => {
  const md = G.renderClaudeMd(META);
  const bad = md.split('\n').filter((l) => HOME.test(l));
  assert.deepEqual(bad, [], '홈 경로 줄: ' + bad.length);
  assert.equal(/web-editor\/(?:docs|_context|CLAUDE\.md)/.test(md), false, '개발 저장소 문서 경로 0(배포에 없음)');
});

test('H2 생성 기능 회귀 0 — 절 머리 · meta 값 그대로', () => {
  const md = G.renderClaudeMd(META);
  for (const h of ['## Project Resources', '## MCP', '## Sections', '## Progress']) assert.ok(md.includes(h), h);
  assert.ok(md.includes('시험 프로젝트'), '제목');
  assert.ok(md.includes('Hook: done'), '진행');
  assert.ok(md.includes('http://localhost:9345/mcp'), 'MCP 엔드포인트');
});

test('H3 generateFolder → 파일 넷 · CLAUDE.md 홈 경로 0', async () => {
  const dir = mkTmpRoot('cmd-home-');
  const r = await G.generateFolder({ basePath: dir, projectName: '시험', projectId: 'proj_t2' });
  for (const f of ['CLAUDE.md', 'project.meta.json', 'NOTES.md', '.mcp.json']) assert.ok(fs.existsSync(path.join(dir, f)), f);
  assert.equal(HOME.test(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8')), false);
  assert.equal(r.meta.id, 'proj_t2');
});

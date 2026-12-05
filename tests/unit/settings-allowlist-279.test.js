/* 279 SEC-SETTINGS-SET-NO-ALLOWLIST-01 — settings:set 이 렌더러 패치를 허용 목록으로 거른다(지디 261128 보안 리뷰 곁 · 샤샤 261205)
 *
 * 옛것: main.js settings:set → writeSettings 가 렌더러가 준 패치를 거르지 않고 settings.json 에 합쳐 썼다.
 * 허용 목록 정본 = 렌더러가 실제로 쓰는 키 전수(/tmp/ss-279-keys.md · settings-modal.js onSave 하나):
 *   윗 키 6 — apiKeys · shortcuts · easterEggs · autoExternalizeOnOpen · showScratchLinkEdges · higgsfieldModel
 *   안 키 — 모달 목록(PROVIDERS · SHORTCUT_ACTIONS · EASTER_EGGS) ∪ 지금 settings.json 에 이미 든 이름
 * ⛔main 만 쓰는 키(version · betaChannel · autoExternalizeDefaultOn) · 경로형 키 = 렌더러 금지 · 거절은 버리되 알린다.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const load = () => require(path.join(ROOT, 'main', 'settings-allow.js'));
const { sliceBlock } = require('./_slice-block.js');
const { mkTmpRoot } = require('./_tmproot.js');
const MAIN = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
/* 진짜 main.js 의 readSettings · writeSettings · setSettingsFromRenderer 를 임시 settings.json 에 물려 돌린다(externalize-default-on.test.js 의 settings() 와 같은 꼴) */
function settingsIpc(raw) {
  const root = mkTmpRoot('goya-279-'); const p = path.join(root, 'settings.json');
  if (raw) fs.writeFileSync(p, JSON.stringify(raw));
  const DEF = new Function(sliceBlock(MAIN, 'const DEFAULT_SETTINGS = ', '대상') + '\nreturn DEFAULT_SETTINGS;')();
  const warns = []; const con = { warn: (...a) => warns.push(a.join(' ')) };
  const api = new Function('fs', 'getSettingsPath', 'DEFAULT_SETTINGS', 'filterSettingsPatch', 'console',
    sliceBlock(MAIN, 'function readSettings(', '대상') + '\n' + sliceBlock(MAIN, 'function writeSettings(', '대상') + '\n' + sliceBlock(MAIN, 'function setSettingsFromRenderer(', '대상')
    + '\nreturn { readSettings, writeSettings, setSettingsFromRenderer };')(fs, () => p, DEF, load().filterSettingsPatch, con);
  return { ...api, file: () => JSON.parse(fs.readFileSync(p, 'utf8')), warns };
}
const CUR = { version: 1, betaChannel: false, autoExternalizeOnOpen: true, autoExternalizeDefaultOn: true, showScratchLinkEdges: true, higgsfieldModel: '',
  apiKeys: { openai: '', gemini: '', anthropic: '' }, shortcuts: { addGap: 'KeyG', oldAction: 'KeyQ' }, easterEggs: { penMode: true } };
/* 설정 창 onSave 가 보내는 꼴 그대로(settings-modal.js:795-802) — 키 하나라도 거절되면 그 설정이 조용히 안 저장된다 = 회귀 */
const MODAL = {
  apiKeys: { openai: 'sk-x', gemini: 'AIza-x', anthropic: 'sk-ant-x', removebg: 'rb-x' },
  shortcuts: { addGap: 'KeyG', addText: 'KeyT', addAsset: 'KeyA', addSection: 'KeyS', pinToggle: 'Backquote', groupBlocks: 'Meta+KeyG', ungroup: 'Meta+Shift+KeyG', wrapInFrame: 'Meta+Alt+KeyG', oldAction: 'KeyQ' },
  easterEggs: { fkeyHotkeys: true, jokerBlock: false, highlightBMode: true, penMode: true, hideGapLayers: false, freeLayoutAnalyze: true, textEffect: true, iconMode: false, badgeTransform: true, youtubeThumb: false },
  autoExternalizeOnOpen: false, showScratchLinkEdges: false, higgsfieldModel: 'soul-v2',
};

test('A1 ★설정 창 저장 패치 = 통째 통과(거절 0) — removebg · 알 뒤 4 · 옛 단축키 이름 포함', () => {
  const r = load().filterSettingsPatch(MODAL, CUR);
  assert.deepStrictEqual(r.rejected, []);
  assert.deepStrictEqual(r.patch, MODAL);
});

test('A2 ★실제 키 회귀 0 — autoExternalizeOnOpen 끄기·켜기(conv-measure 길)', () => {
  const f = load().filterSettingsPatch;
  assert.deepStrictEqual(f({ autoExternalizeOnOpen: false }, CUR), { patch: { autoExternalizeOnOpen: false }, rejected: [] });
  assert.deepStrictEqual(f({ autoExternalizeOnOpen: true }, CUR), { patch: { autoExternalizeOnOpen: true }, rejected: [] });
});

test('A3 ★목록 밖 윗 키 · main 만 쓰는 키 = 거절(버리고 이름을 돌려준다)', () => {
  const r = load().filterSettingsPatch({ showScratchLinkEdges: true, betaChannel: true, version: 9, autoExternalizeDefaultOn: false, foo: 1 }, CUR);
  assert.deepStrictEqual(r.patch, { showScratchLinkEdges: true });
  assert.deepStrictEqual(r.rejected.sort(), ['autoExternalizeDefaultOn', 'betaChannel', 'foo', 'version']);
});

test('A4 ★경로형 키 = 거절(폴더 · 파일 · 실행 경로)', () => {
  const r = load().filterSettingsPatch({ exportDir: '/Users/x/out', ffmpegPath: '/usr/local/bin/ffmpeg', projectsRoot: '~/Documents' }, CUR);
  assert.deepStrictEqual(r.patch, {});
  assert.deepStrictEqual(r.rejected.sort(), ['exportDir', 'ffmpegPath', 'projectsRoot']);
});

test('A5 ★값 꼴이 틀리면 거절 — 참거짓 자리에 글자 · 단축키 자리에 경로 · 키 자리에 객체 · 목록에도 파일에도 없는 안 이름', () => {
  const r = load().filterSettingsPatch({ autoExternalizeOnOpen: 'yes', shortcuts: { addGap: '/bin/sh', addText: 'KeyT', newEvil: 'KeyE' }, apiKeys: { openai: { x: 1 } }, easterEggs: { penMode: 'x', iconMode: true } }, CUR);
  assert.deepStrictEqual(r.patch, { shortcuts: { addText: 'KeyT' }, apiKeys: {}, easterEggs: { iconMode: true } });
  assert.deepStrictEqual(r.rejected.sort(), ['apiKeys.openai', 'autoExternalizeOnOpen', 'easterEggs.penMode', 'shortcuts.addGap', 'shortcuts.newEvil']);
});

test('A6 [음성] 패치가 객체가 아니면 = 빈 패치 · 거절 0(옛 «patch || {}» 와 같다)', () => {
  const f = load().filterSettingsPatch;
  for (const p of [undefined, null, 'x', 3, []]) assert.deepStrictEqual(f(p, CUR), { patch: {}, rejected: [] });
});

test('W1 ★main.js settings:set 이 거르개를 거쳐 writeSettings 를 부르고 거절을 로그·답으로 낸다', () => {
  const src = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
  const line = src.split('\n').find((l) => l.includes("ipcMain.handle('settings:set'"));
  assert.ok(line, 'settings:set 줄');
  assert.ok(!/writeSettings\(patch \|\| \{\}\)/.test(line), '★옛 줄(거르지 않고 씀)이 그대로');
  assert.match(src, /require\('\.\/main\/settings-allow'\)/);
  assert.match(src, /\[settings:set\][^\n]*거절/, '★거절 로그 없음(조용히 버림)');
  assert.match(src, /_rejected/, '★답에 거절 키 없음');
});

test('W2 ★settings-store.js saveSettings(진짜 몸) 는 답의 _rejected 를 떼고(설정 캐시에 안 섞임) warn 한다', async () => {
  const src = fs.readFileSync(path.join(ROOT, 'js', 'settings', 'settings-store.js'), 'utf8');
  const warns = [], evs = [];
  const win = { electronAPI: { setSettings: async () => ({ a: 1, _rejected: ['betaChannel'] }) }, dispatchEvent: (e) => evs.push(e) };
  new Function('window', 'console', 'CustomEvent', sliceBlock(src, 'window.saveSettings = async function', '대상'))(win, { warn: (...a) => warns.push(a.join(' ')) }, class { constructor(t, o) { this.type = t; this.detail = o.detail; } });
  const next = await win.saveSettings({});
  assert.deepStrictEqual(next, { a: 1 }); assert.deepStrictEqual(win._settings, { a: 1 });
  assert.strictEqual(warns.length, 1); assert.match(warns[0], /betaChannel/);
});

test('R1 ★거름은 패치에만 — 모달 저장 autoExternalizeOnOpen false → 파일에 DefaultOn true 남음 → 다시 읽어도 OnOpen false(r207 이주가 끄기를 안 덮음 · 지디 261205)', () => {
  const s = settingsIpc();
  const { oldAction, ...sc } = MODAL.shortcuts;   // 새 파일엔 옛 이름이 없다(oldAction 은 CUR 꼴 시험 몫)
  const r = s.setSettingsFromRenderer({ ...MODAL, shortcuts: sc });
  assert.strictEqual(r._rejected, undefined, '거절 없으면 답에 _rejected 없음');
  assert.strictEqual(s.file().autoExternalizeDefaultOn, true, '★표지가 파일에서 빠졌다(cur·next 에 거름을 걸었다)');
  assert.strictEqual(s.file().autoExternalizeOnOpen, false);
  assert.strictEqual(s.readSettings().autoExternalizeOnOpen, false, '★다시 읽자 끄기가 켜졌다');
  assert.strictEqual(s.file().apiKeys.removebg, 'rb-x', 'removebg 저장');
  assert.strictEqual(s.file().easterEggs.youtubeThumb, false, '알 뒤 4 저장');
});

test('R2 ★렌더러가 main 키를 보내면 거절 · warn · 답 _rejected · 파일 값 그대로', () => {
  const s = settingsIpc({ betaChannel: false, autoExternalizeOnOpen: false, autoExternalizeDefaultOn: true });
  const r = s.setSettingsFromRenderer({ betaChannel: true, autoExternalizeDefaultOn: false, showScratchLinkEdges: false });
  assert.deepStrictEqual(r._rejected.sort(), ['autoExternalizeDefaultOn', 'betaChannel']);
  assert.strictEqual(s.warns.length, 1); assert.match(s.warns[0], /\[settings:set\] 거절/);
  assert.strictEqual(s.file().betaChannel, false); assert.strictEqual(s.file().autoExternalizeDefaultOn, true); assert.strictEqual(s.file().showScratchLinkEdges, false);
  assert.strictEqual(s.readSettings().autoExternalizeOnOpen, false, '끈 값 그대로');
});

test('R3 [음성] main 쪽 writeSettings 길은 그대로(거르지 않음 · ②)', () => {
  const s = settingsIpc();
  s.writeSettings({ betaChannel: true });
  assert.strictEqual(s.file().betaChannel, true);
});

test('A7 ★Object.prototype 이름은 허용 목록을 못 지난다 — constructor · toString · valueOf · hasOwnProperty · toLocaleString · 자기 키 __proto__ (리뷰 r1 · 지디 261205)', () => {
  const p = JSON.parse('{"constructor":"x","toString":"x","valueOf":"x","hasOwnProperty":"x","toLocaleString":"x","__proto__":{"a":1}}');   // IPC 가 주는 꼴 = 자기 키
  const r = load().filterSettingsPatch(p, CUR);
  assert.deepStrictEqual(r.patch, {});
  assert.deepStrictEqual(r.rejected.sort(), ['__proto__', 'constructor', 'hasOwnProperty', 'toLocaleString', 'toString', 'valueOf']);
});

test('R4 ★뚫린 렌더러가 toString 을 보내도 파일에 안 박힌다 · 답 _rejected · 다음 읽기 무사(조건 ②)', () => {
  const s = settingsIpc();
  const r = s.setSettingsFromRenderer(JSON.parse('{"toString":"x","constructor":"y","__proto__":{"b":1},"showScratchLinkEdges":false}'));
  assert.deepStrictEqual(r._rejected.sort(), ['__proto__', 'constructor', 'toString']);
  assert.strictEqual(Object.prototype.hasOwnProperty.call(s.file(), 'toString'), false);
  assert.strictEqual(String(s.readSettings()), '[object Object]');
  assert.strictEqual(s.file().showScratchLinkEdges, false);
});

test('A8 ★안 키 값 null 은 통과(지우기 뜻 · 옛 파일 apiKeys.openai null 이 저장마다 거절로 쌓이지 않게 · 지디 261205) · 윗 키 null 은 거절', () => {
  const r = load().filterSettingsPatch({ apiKeys: { openai: null }, easterEggs: { penMode: null }, shortcuts: { addGap: null }, autoExternalizeOnOpen: null }, CUR);
  assert.deepStrictEqual(r.patch, { apiKeys: { openai: null }, easterEggs: { penMode: null }, shortcuts: { addGap: null } });
  assert.deepStrictEqual(r.rejected, ['autoExternalizeOnOpen']);
});

test('M1 ★대조 — 설정 창 onSave(진짜 몸)가 보내는 키 전부(안 키까지) ⊂ 허용 목록 · 모달에 키·항목을 더하고 목록을 잊으면 빨강(지디 261205)', async () => {
  const src = fs.readFileSync(path.join(ROOT, 'js', 'settings', 'settings-modal.js'), 'utf8');
  /* 닻은 글자 그대로 셋(변수 닻 0 — anchor-signature-ratchet) */
  const PROVIDERS = new Function(sliceBlock(src, 'const PROVIDERS = [', '대상') + '\nreturn PROVIDERS;')();
  const ACT = new Function(sliceBlock(src, 'const SHORTCUT_ACTIONS = [', '대상') + '\nreturn SHORTCUT_ACTIONS;')();
  const EGG = new Function(sliceBlock(src, 'const EASTER_EGGS = [', '대상') + '\nreturn EASTER_EGGS;')();
  const one = (arr, v) => Object.fromEntries(arr.map((x) => [x.key, v]));
  const _draft = { apiKeys: one(PROVIDERS, 'k'), shortcuts: one(ACT, 'KeyQ'), easterEggs: one(EGG, true), autoExternalizeOnOpen: true, showScratchLinkEdges: true, higgsfieldModel: 'm' };
  let sent = null;
  const win = { saveSettings: async (p) => { sent = p; } };
  const onSave = new Function('window', '_draft', 'toast', 'closeSettingsModal', sliceBlock(src, 'async function onSave()', '대상') + '\nreturn onSave;')(win, _draft, () => {}, () => {});
  await onSave();
  assert.ok(sent && Object.keys(sent).length >= 6, 'onSave 가 패치를 보냈다');
  assert.ok(Object.keys(sent.apiKeys).length === PROVIDERS.length && Object.keys(sent.easterEggs).length === EGG.length && Object.keys(sent.shortcuts).length === ACT.length, '모달 목록 전부가 실렸다');
  assert.deepStrictEqual(load().filterSettingsPatch(sent, {}).rejected, [], '★모달이 보내는 키가 허용 목록 밖');
});

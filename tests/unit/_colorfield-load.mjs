/* _colorfield-load — color-picker.js 를 node 에 올린다(import 둘만 갈음: gradient-model = 실물 사본 · escHtml = _helpers.js 실물 몸 잘라 씀) · 탑 W4 261127 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import { createRequire } from 'module';

const _req = createRequire(import.meta.url);
const { mkTmpRoot } = _req('./_tmproot.js');   // 치우기는 공용 자(_tmproot.js)가 쥔다 — tmproot-sole-owner
const { readSrc } = _req('./_srcread.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function loadColorPicker() {
  const P = path.join(ROOT, 'js/props');
  const tmp = mkTmpRoot('cf-load-');
  const helpers = readSrc(P, '_helpers.js');
  const esc = helpers.slice(helpers.indexOf('export function escHtml('), helpers.indexOf('\n}\n', helpers.indexOf('export function escHtml(')) + 3).replace('export function', 'function');
  fs.copyFileSync(path.join(P, 'gradient-model.js'), path.join(tmp, 'gradient-model.mjs'));
  const src = readSrc(P, 'color-picker.js')
    .replace("from './gradient-model.js'", "from './gradient-model.mjs'")
    .replace(/^import \{ escHtml \} from '\.\/_helpers\.js';.*$/m, esc);
  fs.writeFileSync(path.join(tmp, 'cp.mjs'), src);
  globalThis.window = globalThis.window || globalThis;
  globalThis.document = globalThis.document || { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; },
    createElement() { return { style: {}, classList: { add() {} }, setAttribute() {}, appendChild() {} }; }, body: { appendChild() {} } };
  return import(pathToFileURL(path.join(tmp, 'cp.mjs')).href);
}
export const DEFAULT_CASES = [
  { idPrefix: 'a', hex: '#ff0000' },
  { idPrefix: 'b-bg', hex: '#00FF00', alpha: 50, placeholder: '없음' },
  { idPrefix: 'c', hex: '#abc', gradientCss: 'linear-gradient(90deg, #000 0%, #fff 100%)' },
  { idPrefix: 'd', hex: 'bad' },
  { idPrefix: 'e', hex: '#123456', alpha: 0, placeholder: '"q"<x>' },
  { idPrefix: 'f', hex: '', alpha: 100, gradientCss: '"><img>' },
];

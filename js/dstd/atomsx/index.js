/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
import * as m0 from './hint.js';
import * as m1 from './thumb.js';
import * as m2 from './cp-field.js';
import * as m3 from './cp-eyedropper.js';
import * as m4 from './cp-swatches.js';
import * as m5 from './row-label.js';
import * as m6 from './text-align.js';
import * as m7 from './holo-swatches.js';
import * as m8 from './angle-dial.js';
/* 꽂는 원자 등록부(현빈 261222 «남은 원자 후보 · 하네스») — 원자 하나 = 파일 하나(atomsx/<file>.js) · 워커는 제 파일만 · 이 목록·asm.js·catalog.js 는 대성만
 * 원자 파일 약속:
 *   export const atom = { id: 'ctrl-…'(원자 ID · 영어 소문자), key: '칸 부품 열쇠(짧게 · 다른 원자와 안 겹침)', name: '한글 이름', group: 'input'|'button'|'picker'|'end',
 *     cls: '앱 class', src: '앱 원천 파일:줄(함수 있으면 함수 이름)', mark: '마크업 한 줄 요약', vars: '받는 값', note: 'html 설명(쓰는 곳 · 앱 함수 있나 · 왜 이 꼴)',
 *     status: '됨'(앱 그대로) | '시안',
 *     draw(A, v) → html  : A = 앱 함수 묶음 · v = 칸 값(문자열 · 없으면 기본) — 앱 함수가 있으면 그 출력 그대로(1순위) · 없으면 앱 마크업·class 그대로(파일:줄 근거) · 새 꼴 지어내기 0
 *     states: [['캡션', v], …] }
 * 칸 하나에 들어가는 꼴이어야 함(분자·모듈이 칸에 넣어 씀) · 칸 높이 24px 기준(넘치면 note 에 적기) */
export const ATOMX_FILES = ['hint', 'thumb', 'cp-field', 'cp-eyedropper', 'cp-swatches', 'row-label', 'text-align', 'holo-swatches', 'angle-dial'];
const MODS = [m0, m1, m2, m3, m4, m5, m6, m7, m8];
export const loadAtomsX = () => Promise.resolve(ATOMX_FILES.map((f, i) => ({ f, atom: MODS[i].atom })));

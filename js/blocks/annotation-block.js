// annotation-block.js — 펜툴 어노테이션 블록 팩토리 (block-factory.js에서 분리, 2026-06-14)
// section 좌상단 기준 절대좌표 points[] (마지막 점이 라벨 위치).
// 분리 사유: block-factory.js(4400+줄) 책임 분해 — 어노테이션 생성/렌더 SVG 헬퍼는 자기완결 단위.
// 외부 의존: window.genId 하나(전역). window.* 노출은 기존과 동일 유지(annotation-tool.js / prop-annotation.js 호환).

import { checkerBgBigColors } from '../checker-tokens.js';
import { escHtml } from '../props/_helpers.js';   // 저장본 색·src → 속성(따옴표·꺾쇠 이스케이프 · 정본 한 벌)
import { safeImgSrc } from './zoom-geometry.js';
/* ★1013t2C6 — 라벨 글 정화(스티커 글과 같은 한 벌)
   ★1017t1h3 — ＋라벨 «부분 서식»(고른 글자만 색·크기·⌘B/I/U/S). ⛔새 거르개를 ★만들지 않았다 —
     스티커·그리드 줄·line-host 가 쓰는 ★그 모듈 ★한 벌을 그대로 들인다(그 파일 머리말 소비자 명부 ⑸). */
import { stripCtlChars, sanitizeRichTextHtml, richTextHasFormatting, richTextBlocksToBreaks } from '../util/sanitize-rich-text.js';
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersCss = (a, s) => globalThis.cornerRadii?.cornersCss(a, s) ?? `${s}px`;

// ★«부를 때» 찾는다 — 모듈 로드 시점에 잡아두면 drag-utils 가 아직 window.genId 를
//   안 심었을 때 폴백에 고정돼, 여기서 만든 블록만 actorId 조각이 빠진다(협업에서 출처 불명).
const genId = (p) => (typeof window.genId === 'function'
  ? window.genId(p)
  : p + '_' + Math.random().toString(36).slice(2, 9));

let _dimWarned = false;   /* ★t3-01 — 적재 누락 경고는 ★한 번만(콘솔을 ★안 채운다) */
const ANNOT_DEFAULTS = {
  strokeColor:     '#1a1a1a',    // 디폴트: 검정 (프리셋에서 빨강/파랑 등 선택 가능)
  strokeWidth:     1.5,
  anchorShape:     'circle',     // 'circle' | 'square' | 'triangle' | 'arrowhead' | 'glow' | 'pipe' | 'slash' | 'none'
                                 //   ★pipe·slash 는 ★치수선(annotKind='dim')의 ★끝 막음 표시다(angleDeg 를 그대로 쓴다)
  anchorSize:      7,            // 시작점 도형 크기 (지름 또는 한 변)
  labelFontSize:   24,           // ★1013t1A2 현빈 「텍스트는 기본 24」 — 옛 저장본은 dataset.labelFontSize 를 들고 있어 그대로
  labelColor:      '#1a1a1a',
  labelBg:         '#ffffff',
  labelBorderColor:'#1a1a1a',
  text:            '텍스트',
  labelMode:       'text',       // 'text' | 'image'
  labelImageSrc:   '',           // image 모드일 때 dataURL 또는 URL
  labelImageSize:  120,          // image 모드 정사각 가로px (= 세로)
  labelImageRadius: 0,           // image 모드 border-radius (0~50, %)
  labelBorderStyle: 'solid',     // 'solid' | 'dashed' | 'dotted'
  labelBorderWidth: 1,           // border 두께 (px)
  lineStyle:       'solid',      // ★STROKE-LINE-BLOCKS-STD-01(0.9.13 209 마감 ◑) 주석 선 꼴 'solid'|'dashed'|'dotted' — ⫶ «Stroke 설정» · 실선이면 키 없음(옛 바이트)
  labelPad:        null,         // ★1017t1h5 — 라벨 여백(px, 0..24, 사방 동일). null = CSS 기본(4px 8px) 유지 — 안 건드리면 키를 안 단다.
  /* ★1013t2C6 「라벨 너비도 조절이 되면 좋겠다 · 라벨박스에도 핸들 · 첨에는 모서리 라운드를 주지말 것」 — labelPad 와 같은 꼴.
     labelWidth  = 라벨 상자 너비(px · 테두리 포함 · ANNOT_LIMITS.labelWidth). null = 글 길이만큼(옛 동작 · 키 없음).
                   정하면 그 너비에서 글이 접힌다(white-space: pre-wrap — 명시한 줄바꿈은 그대로).
     labelRadius = 라벨 모서리(px · 0..50). null = CSS 기본(4px) — 키가 없는 «옛 저장본»은 그대로 4px 다.
                   ★택일5(f2ab25cc · 261022 현빈 msg5223 ⒝ 「기본값은 지금처럼 유지(0 으로 안 돌림)」)의 «치수선 라벨 모서리» 칸과
                   ★같은 키 하나다(합침 261026) — 폭은 그쪽 0..50(라벨그룹 «모서리»와 같은 꼴), 기본 null(4px) 도 그쪽 그대로.
                   치수선은 만들 때 이 키를 안 넘긴다 ⇒ 치수선 라벨은 4px 로 태어난다(택일5) · 펜 어노테이션만 0(1013t2C6 ⓒ).
                   ⛔여기 기본값을 0 으로 두지 마라 — rebindAll 이 키 없는 옛 저장본을 이 기본으로 다시 그린다.
                   «새로 만든» 라벨의 0 은 펜툴(js/annotation-tool.js)이 만들 때 넘긴다. */
  labelWidth:      null,
  labelRadius:     null,

  /* ★★t3-01 사이즈 스티커(치수선) — ★`annotKind: 'dim'` 일 때만 쓰인다.
     ⛔그 표식이 없으면 ★이 칸들은 ★한 번도 읽히지 않고 ★기존 어노테이션은 ★한 글자도 안 달라진다.
     ★기하는 ★js/blocks/annot-dim-geometry.js ★한 자리에서 센다(단위 검사가 vm 으로 ★진짜 부른다). */
  annotKind:       '',           // '' (기존 어노테이션) | 'dim' (치수선)
  dimAxis:         'auto',       // 'auto' | 'h' | 'v' — 두 점이 비뚤어도 가로/세로로 재게 한다
  dimOffset:       24,           // 수직 치우침(px, 부호) — 치수선을 선 밖으로 밀어낸다
  dimSlide:        0,            // 선 따라 밀기(px) — |값| < 12 면 0 으로 붙는다(자석)
  dimGap:          4,            // 보조선이 원래 점에서 띄는 간격(px)
  dimOver:         6,            // 보조선이 치수선을 지나가는 넘침(px)
  dimShowExt:      true,         // 보조선을 그리나
  dimExtStyle:     'solid',      // 보조선 선꼴 — 'solid' | 'dashed' | 'dotted' (현빈 261021: 「점선이나 대시로도」)
  dimLabelLift:    11,           // 글을 치수선에서 띄우는 거리(px) — 0 이면 선 위에 겹친다(현빈 261021 지적)
  /* ★★치수선 ★양끝의 ★절대좌표(섹션 기준). ⛔`points`(=잰 기준점 d·c)와 ★다른 것이다.
     ★현빈 261021 2차: 「d점과 c점은 ★기준점으로 찍지만 ★치수선(a,b)를 놓고 봤을때 ★da, cb 의 길이는
       ★달라질수 있어」 ⇒ ★a·b 를 ★각각 끌 수 있어야 하므로 ★따로 저장한다.
     ★∅ 이면 ★치우침·좌우로 ★계산한다(③클릭 직후의 첫 자리 · 옛 저장본도 그 길로 간다). */
  dimUnit:         'mm',         // ★단위만 기억한다 — ★값은 `text` 로 들어간다(⛔둘째 명부를 안 만든다)
  dimA:            null,
  dimB:            null,
};
window.ANNOT_DEFAULTS = ANNOT_DEFAULTS;

/* ★★1017t1h3 — 라벨 글 «부분 서식» (현빈 원문: 「라벨의 텍스트인 경우 선택한 영역만 색지정 혹은
 *   폰트크기 등 각 다르게 입력할수 있게해줘. 일반 텍스트 블럭 처럼 말야.」) ─────────────────
 *
 * ★★«평문 한 덩이»는 ★그대로 산다 — `dataset.text` 가 ★정본이고 ★labelHtml 은 ★덧붙는 칸이다.
 *   ⇒ ★옛 저장본(labelHtml 키 없음)은 ★한 글자도 안 달라진다(아래 팩토리의 갈림 ＋ 스티커 `textHtml` 과 같은 규약).
 *
 * ★★1013t2C6 의 금지는 ★살아 있다 — 그 커밋이 막은 것은 ★«평문 글자열을 ★innerHTML 에 ★날로 넣기»다
 *   (라벨에 `<b>x</b>` 를 ★치면 다시 그릴 때 ★태그가 됐다). ★여기도 ★날로 넣지 않는다 —
 *   ★넣는 것은 ★«편집기가 만든 ★마크업»이고, ★그릴 때마다 ★다시 거른다(저장본·.gdt 변조 대비).
 *   ★사용자가 ★타이핑한 `<` 는 ★contenteditable 직렬화가 ★`&lt;` 로 내므로 ★글자로 남는다
 *   (⇒ 1013t2C6 의 ★증상이 ★돌아오지 않는다 — ★그 축을 검사가 잰다).
 *   ⛔«이스케이프 사본»도 ★여전히 금지다 — ★거르개는 ★공용 한 벌(sanitizeRichTextHtml) ★하나다.
 *
 * ★허용목록 — ★`font-size` 는 ★기본 명부(RICH_TEXT_ALLOWED_STYLE_PROPS)에 ★없다.
 *   ⛔기본 명부에 ★더하지 않았다 — 더하면 ★스티커·모달·그리드 줄·line-host ★네 소비자의 ★공격면이 ★같이 넓어진다.
 *   ⇒ ★`opts.styleProps` 로 ★이 소비자만 연다(점 찍기의 `--tb-dot-i` 선례). 값은 ★«수+px»만 —
 *     ★그 좁히기는 ★sanitize-rich-text.js 의 ★`RICH_TEXT_STRICT_STYLE_VALS` 가 한다(⛔VAL_WORD 를 안 탄다).
 *   ⛔`classes` 는 ★열지 않았다 — 라벨엔 ★형광펜·점이 ★없다(열 까닭이 ★지금 ★0 이다).
 */
export const ANNOT_RICH_TEXT_OPTS = Object.freeze({ styleProps: Object.freeze(['font-size']) });
window.ANNOT_RICH_TEXT_OPTS = ANNOT_RICH_TEXT_OPTS;

/** ★그릴 때 쓰는 거르개 — 저장본·.gdt 를 손대 넣은 script·on*·javascript:·url( 이 ★여기서 걸린다. */
function annotLabelHtml(raw) {
  return raw ? sanitizeRichTextHtml(String(raw), ANNOT_RICH_TEXT_OPTS) : '';
}
window.annotLabelHtml = annotLabelHtml;

/** ★편집기(contenteditable) 산출 → ★저장할 HTML. ★거르기 «전»에 블럭 경계(Enter 가 만든 `<div>`·자리표시 `<br>`)를
 *  `<br>` 로 ★먼저 편다 — 안 펴면 sanitize 가 DIV 를 ★언랩만 해 `text`(\n 둘)와 `labelHtml`(한 줄)이 ★줄 수에서 갈린다
 *  (line-host `_lnReadHtml` 과 ★같은 식 · 그쪽 LR8 과 ★같은 함정). */
function annotReadLabelHtml(el) {
  const raw = el && el.innerHTML != null ? String(el.innerHTML) : '';
  return raw ? sanitizeRichTextHtml(richTextBlocksToBreaks(raw), ANNOT_RICH_TEXT_OPTS) : '';
}
window.annotReadLabelHtml = annotReadLabelHtml;

/** ★저장할 값인가 — ★«서식이 ★실제로 있을 때»만 싣는다. 없으면 `''` ⇒ 부르는 자가 ★키를 ★지우고 ★평문 경로로 돌아간다
 *  (`<br>` 만 든 줄바꿈은 ★서식이 ★아니다 — 그건 `text` 의 \n 이 ★이미 들고 있다). */
function annotLabelHtmlToStore(html) {
  return richTextHasFormatting(html, ANNOT_RICH_TEXT_OPTS) ? html : '';
}
window.annotLabelHtmlToStore = annotLabelHtmlToStore;

/* ★1013t1A3 — 라벨 «개별 위치»(방사형 블럭 호의 항목 라벨 간격 labelDx/labelDy 를 차용 · b67106ab).
   뜻: 자동 위치(마지막 점 + 4방향 부착 transform)로부터의 차이(px, 섹션 좌표). 선 끝점은 그대로 두고 라벨만 떨어진다.
   저장: dataset.labelDx / labelDy — 0 이면 키를 안 단다(= 자동 배치). 그리기: CSS `translate` 속성
   (transform 과 따로 노는 속성이라 4방향 부착 transform 을 안 건드린다).
   ⛔style 에서 translate 는 «맨 끝»이다 — makeAnnotationBlock 도, 라이브 쓰기(annotApplyLabelOffset)도.
     순서가 갈리면 다시 그린 라벨과 라이브 라벨의 style 문자열이 달라 ⌘Z 유령 칸이 난다(아래 F2 주석과 같은 병). */
const ANNOT_LIMITS = { labelDx: { min: -600, max: 600 }, labelDy: { min: -600, max: 600 },
  anchorRot: { min: -180, max: 180 },   // ★1013t2C7 — 시작점 회전(°) · −180..180 으로 감는다
  labelWidth: { min: 24, max: 1200 },   // ★1013t2C6 — 라벨 너비(px)
  labelRadius: { min: 0, max: 50 } };   // ★1013t2C6 · 택일5 — 라벨 모서리(px · 택일5 «모서리» 칸 0~50 과 같은 폭)
window.ANNOT_LIMITS = ANNOT_LIMITS;
function _annClampOff(v, key) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return 0;
  return Math.min(ANNOT_LIMITS[key].max, Math.max(ANNOT_LIMITS[key].min, n));
}
/** 라벨 오프셋 읽기 → { dx, dy } (없으면 0). */
function annotLabelOffsetOf(block) {
  const ds = block?.dataset || {};
  return { dx: _annClampOff(ds.labelDx || 0, 'labelDx'), dy: _annClampOff(ds.labelDy || 0, 'labelDy') };
}
/** 개별 위치가 있나. */
function annotLabelIsManual(block) {
  const o = annotLabelOffsetOf(block);
  return o.dx !== 0 || o.dy !== 0;
}
/** 라벨 DOM 에 오프셋을 칠한다 — translate 를 떼고 «맨 끝»에 다시 붙인다(0 이면 뗀 채). */
function annotApplyLabelOffset(block) {
  const label = block?.querySelector?.('.annot-label');
  if (!label) return;
  const { dx, dy } = annotLabelOffsetOf(block);
  label.style.removeProperty('translate');
  if (dx !== 0 || dy !== 0) label.style.translate = `${dx}px ${dy}px`;
}
/** 오프셋 쓰기(dataset + 그리기). 0 이면 키를 지운다. 바뀌었으면 true. */
function annotSetLabelOffset(block, dx, dy) {
  const before = annotLabelOffsetOf(block);
  const x = _annClampOff(dx, 'labelDx'), y = _annClampOff(dy, 'labelDy');
  if (x === 0) delete block.dataset.labelDx; else block.dataset.labelDx = String(x);
  if (y === 0) delete block.dataset.labelDy; else block.dataset.labelDy = String(y);
  annotApplyLabelOffset(block);
  return before.dx !== x || before.dy !== y;
}
/** 자동 배치로 되돌리기 — 바뀌었으면 true. */
function annotResetLabelOffset(block) {
  return annotSetLabelOffset(block, 0, 0);
}
Object.assign(window, { annotLabelOffsetOf, annotLabelIsManual, annotApplyLabelOffset, annotSetLabelOffset, annotResetLabelOffset });

/* ★1013t2C6 — 라벨 너비·모서리 «값 한 벌». null(키 없음) = 옛 동작. 범위 밖은 범위로 자른다. */
function annotClampLabelBox(v, key) {
  if (v == null || v === '') return null;
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return null;
  return Math.min(ANNOT_LIMITS[key].max, Math.max(ANNOT_LIMITS[key].min, n));
}
/* 라벨 상자 꾸밈(너비·모서리)을 라이브 라벨에 칠한다 — 팩토리 인라인과 «같은 값»(패널·손잡이 끌기가 부른다).
   이미지 모드는 상자 = 그림 크기(labelImageSize)·라운드(labelImageRadius)라 여기선 안 만진다. */
function annotApplyLabelBox(block) {
  const label = block?.querySelector?.('.annot-label');
  if (!label || block.dataset.labelMode === 'image') return;
  const w = annotClampLabelBox(block.dataset.labelWidth, 'labelWidth');
  const r = annotClampLabelBox(block.dataset.labelRadius, 'labelRadius');
  /* ★순서를 팩토리와 맞춘다(F2 — 다시 그린 라벨과 라이브 라벨의 style 문자열이 같아야 ⌘Z 유령 칸이 안 난다):
     … padding · width · box-sizing · white-space · border-radius · translate. 나중에 붙은 padding 이 뒤로 밀려 있을 수 있어
     padding 부터 떼고 다시 붙인다(값은 그대로). */
  const pad = label.style.padding;
  ['padding', 'width', 'box-sizing', 'white-space', 'border-radius'].forEach((k) => label.style.removeProperty(k));
  if (pad) label.style.padding = pad;
  if (w != null) {
    label.style.width = w + 'px';
    label.style.boxSizing = 'border-box';
    label.style.whiteSpace = 'pre-wrap';
  }
  const _lc = readCorners(block.dataset, 'labelRadius')?.map((v) => annotClampLabelBox(v, 'labelRadius') ?? 0) || null;   // 모서리 따로(7-3) — 치수선 라벨 · 한 값 키 없어도(CSS 기본 4) 켬이면 네 값
  if (_lc) label.style.borderRadius = cornersCss(_lc); else if (r != null) label.style.borderRadius = r + 'px';
  annotApplyLabelOffset(block);   // translate 는 «맨 끝»(위 머리말)
}
Object.assign(window, { annotClampLabelBox, annotApplyLabelBox });

/* ★1013t2C7 — 시작점(삼각형·화살촉) «회전». A3 라벨 위치와 같은 길이다.
   뜻: 자동 방향(첫 선분의 각 · _calcAnchorAngle)에 «더하는» 각(°). 선을 움직이면 화살촉이 따라 돈다.
   저장: dataset.anchorRot — 0 이면 키를 안 단다(= 자동 방향). −180..180 으로 감는다(asset-rotate.js 꼴).
   값은 소수 둘째 자리까지 — 보통 끌기·숫자칸은 정수, ⇧ 끌기는 «절대» 방향을 45° 에 맞추느라 소수가 남는다.
   그리기는 annotRedrawAnchor 한 벌(라이브 = rebindAll · F2 멱등). */
function _annWrapRot(v) {
  let n = Number(v);
  if (!Number.isFinite(n)) return 0;
  n = Math.round(n * 100) / 100;
  n = ((n % 360) + 360) % 360;
  if (n > ANNOT_LIMITS.anchorRot.max) n -= 360;
  n = Math.round(n * 100) / 100;
  return n === 0 ? 0 : n;   // −0 을 0 으로
}
/** 시작점 회전 읽기(없으면 0). */
function annotAnchorRotOf(block) {
  return _annWrapRot(block?.dataset?.anchorRot || 0);
}
/** 회전 쓰기(dataset + 시작점·회전 손잡이 다시 그리기). 0 이면 키를 지운다. 바뀌었으면 true. */
function annotSetAnchorRot(block, deg) {
  if (!block) return false;
  const before = annotAnchorRotOf(block);
  const r = _annWrapRot(deg);
  if (r === 0) delete block.dataset.anchorRot; else block.dataset.anchorRot = String(r);
  annotRedrawAnchor(block, annotPropsFromDataset(block).points);
  return before !== r;
}
/** 자동 방향으로 되돌리기 — 바뀌었으면 true. */
function annotResetAnchorRot(block) {
  return annotSetAnchorRot(block, 0);
}
Object.assign(window, { annotAnchorRotOf, annotSetAnchorRot, annotResetAnchorRot });

// shape별 SVG anchor 노드 문자열
// angleDeg: 첫 segment 방향(도). triangle / arrowhead 회전에 사용. 그 외 shape는 무관.
function _renderAnchorSVG(shape, size, x, y, color, angleDeg = 0) {
  color = escHtml(color);   // 저장본 data-stroke-color → fill/stroke 속성
  const s = Math.max(2, Number(size) || 7);
  const half = s / 2;
  if (shape === 'none') return '';
  if (shape === 'square') {
    return `<rect class="annot-anchor" x="${x - half}" y="${y - half}" width="${s}" height="${s}" fill="${color}"/>`;
  }
  if (shape === 'triangle') {
    // anchor 기준 오른쪽으로 향하는 정삼각형 — 회전은 angleDeg+180 (꼭지점이 anchor 위치를 가리키도록)
    const h = s * Math.sqrt(3) / 2;
    const tx1 = x + h * (2/3),       ty1 = y;            // 꼭지점 (끝)
    const tx2 = x - h * (1/3),       ty2 = y - half;     // 좌상
    const tx3 = x - h * (1/3),       ty3 = y + half;     // 좌하
    const adj = angleDeg + 180;
    return `<polygon class="annot-anchor" points="${tx1},${ty1} ${tx2},${ty2} ${tx3},${ty3}" fill="${color}" transform="rotate(${adj} ${x} ${y})"/>`;
  }
  if (shape === 'arrowhead') {
    // V자 stroke (선 두 개) — anchor에서 양쪽 뒤로 벌어짐. 회전 +180 (V 끝이 anchor 자체 위치를 가리키게)
    const len = s * 1.2;            // V 길이
    const spread = s * 0.85;        // V 폭
    const lx = x - len, lyTop = y - spread, lyBot = y + spread;
    const sw = Math.max(1.2, s * 0.22);
    const adj = angleDeg + 180;
    return `<g class="annot-anchor" transform="rotate(${adj} ${x} ${y})">`
         + `<line x1="${lx}" y1="${lyTop}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
         + `<line x1="${lx}" y1="${lyBot}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
         + `</g>`;
  }
  if (shape === 'glow') {
    // 그라데이션 서클 — 중심 진하고 가장자리로 갈수록 옅어짐 (radial gradient).
    // defs/circle 둘 다 같이 제거되도록 <g class="annot-anchor">로 묶음.
    const gradId = 'annot-glow-' + Math.random().toString(36).slice(2, 9);
    const r = s; // 글로우 반경 = size (시각상 일반 circle보다 부드럽게 더 큼)
    return `<g class="annot-anchor">`
         + `<defs><radialGradient id="${gradId}">`
         + `<stop offset="0%" stop-color="${color}" stop-opacity="0.95"/>`
         + `<stop offset="55%" stop-color="${color}" stop-opacity="0.45"/>`
         + `<stop offset="100%" stop-color="${color}" stop-opacity="0"/>`
         + `</radialGradient></defs>`
         + `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${gradId})"/>`
         + `</g>`;
  }
  if (shape === 'pipe') {
    /* ★★t3-01 — ★제도 치수선의 ★끝 막음 표시. ★현빈 원문: 「그 선 양끝에는 ★파이프 같은 게 붙어 있어야 돼」
       ★angleDeg 를 ★그대로 쓴다 — 부르는 쪽(치수선)이 ★이미 「선에 ★수직」으로 계산해 준다.
       ⛔여기서 ★다시 90 을 더하지 않는다(그러면 ★선과 ★나란해져 ★안 보인다). */
    const len = s * 1.6;          /* ★크기 슬라이더가 ★길이를 민다 — 현빈 「움직이면 길어졌다 줄어들었다」 */
    const sw = Math.max(1, s * 0.26);
    return `<line class="annot-anchor" x1="${x - len / 2}" y1="${y}" x2="${x + len / 2}" y2="${y}"`
         + ` stroke="${color}" stroke-width="${sw}" stroke-linecap="round"`
         + ` transform="rotate(${angleDeg} ${x} ${y})"/>`;
  }
  if (shape === 'slash') {
    /* ★제도에서 흔한 ★빗금 꼴 — 파이프를 ★45° 기울인 것 */
    const len = s * 1.6;
    const sw = Math.max(1, s * 0.26);
    return `<line class="annot-anchor" x1="${x - len / 2}" y1="${y}" x2="${x + len / 2}" y2="${y}"`
         + ` stroke="${color}" stroke-width="${sw}" stroke-linecap="round"`
         + ` transform="rotate(${angleDeg + 45} ${x} ${y})"/>`;
  }
  // default circle
  return `<circle class="annot-anchor" cx="${x}" cy="${y}" r="${half}" fill="${color}"/>`;
}
window._renderAnnotAnchorSVG = _renderAnchorSVG;

/* ★★t3-01 — 치수선 SVG 를 ★한 자리에서 만든다. ★팩토리와 ★패널 재렌더가 ★같이 쓴다.
   ⛔두 자리에서 따로 그리면 ★패널로 고친 값이 ★화면에 ★안 먹는 병이 난다
     (2026-10-21 실측: `_rerenderAnnotation` 이 ★부분 갱신이라 ★치수선을 ★안 다시 그렸다 —
      dataset 은 -70 인데 화면은 ★30 자리 그대로였다). ⇒ `annotRedrawAnchor` 와 ★같은 꼴. */
function _renderDimSVG(g, o) {
  const [da, db] = g.line;
  const sw = o.strokeWidth, sc = escHtml(o.strokeColor);   // 저장본 data-stroke-color → stroke 속성
  const extW = Math.max(0.5, sw * 0.7);
  /* ★★261021 현빈: 「치수 보조선은 ★점선이나 ★대시로도 할수 있게해줘」 — 선 두께에 맞춰 ★눈금을 민다 */
  const dash = o.dimExtStyle === 'dashed' ? ` stroke-dasharray="${(extW * 4).toFixed(1)} ${(extW * 3).toFixed(1)}"`
             : o.dimExtStyle === 'dotted' ? ` stroke-dasharray="${(extW * 0.1).toFixed(2)} ${(extW * 2.4).toFixed(1)}"`
             : '';
  const ext = o.dimShowExt !== false ? g.ext.map(([p0, p1]) =>
    `<line class="annot-dim-ext" x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="${sc}" stroke-width="${extW}"${dash} stroke-linecap="round"/>`
  ).join('') : '';
  return `<line class="annot-dim-line" x1="${da[0]}" y1="${da[1]}" x2="${db[0]}" y2="${db[1]}" stroke="${sc}" stroke-width="${sw}" stroke-linecap="round"/>`
    + ext
    + _renderAnchorSVG(o.anchorShape, o.anchorSize, da[0], da[1], o.strokeColor, g.pipeDeg[0])
    + _renderAnchorSVG(o.anchorShape, o.anchorSize, db[0], db[1], o.strokeColor, g.pipeDeg[1]);
}

/* ★패널이 부른다 — ★치수선 ★그림과 ★라벨 자리를 ★다시 낸다. ★치수선이 아니면 ★아무것도 안 한다. */
window.annotRedrawDim = function (block, st) {
  if (!block || !st || st.annotKind !== 'dim') return false;
  if (typeof window.annotDimGeometry !== 'function') return false;
  const g = window.annotDimGeometry(st.points, {
    dimAxis: st.dimAxis, dimOffset: st.dimOffset, dimSlide: st.dimSlide,
    dimGap: st.dimGap, dimOver: st.dimOver, dimLabelLift: st.dimLabelLift,
    dimA: st.dimA, dimB: st.dimB,
  });
  if (!g) return false;
  const svg = block.querySelector('.annot-svg');
  if (!svg) return false;
  svg.innerHTML = _renderDimSVG(g, {
    strokeColor: st.strokeColor, strokeWidth: st.strokeWidth,
    anchorShape: st.anchorShape, anchorSize: st.anchorSize, dimShowExt: st.dimShowExt,
    dimExtStyle: st.dimExtStyle,
  });
  const label = block.querySelector('.annot-label');
  if (label) {
    const at = g.labelAt || g.mid;
    label.style.left = at[0] + 'px';
    label.style.top = at[1] + 'px';
    label.style.transform = 'translate(-50%,-50%)';
    /* ★★t3-01 — ★글도 ★여기서 갱신한다. ⛔안 하면 ★패널로 고친 「120mm」가 ★화면에 ★안 뜬다
       (치수선은 `_rerenderAnnotation` 의 ★아래 갈래를 ★안 타고 ★여기서 ★빠져나가기 때문이다).
       ⛔편집 중(contenteditable=true)이면 ★건드리지 않는다 — ★타이핑을 ★덮어쓴다. */
    if (label.getAttribute('contenteditable') !== 'true' && st.labelMode !== 'image') {
      const want = String(st.text ?? '');
      if ((label.textContent || '') !== want) label.textContent = want;
    }
  }
  return true;
};

// 라벨 부착 모서리 = 마지막 segment 방향으로 결정 (좌/우/상/하 중앙 4방향)
// 중복점(같은 좌표) skip — 펜툴 더블클릭 종료 시 마지막 점이 중복으로 push되는 케이스 방어
function _calcLabelTransform(points) {
  if (!Array.isArray(points) || points.length < 2) return 'translate(0,-50%)';
  const last = points[points.length - 1];
  let prev = null;
  for (let i = points.length - 2; i >= 0; i--) {
    const p = points[i];
    if (p[0] !== last[0] || p[1] !== last[1]) { prev = p; break; }
  }
  if (!prev) return 'translate(0,-50%)';
  const dx = last[0] - prev[0];
  const dy = last[1] - prev[1];
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'translate(0,-50%)' : 'translate(-100%,-50%)';
  }
  return dy >= 0 ? 'translate(-50%,0)' : 'translate(-50%,-100%)';
}
window._calcAnnotLabelTransform = _calcLabelTransform;

// 첫 segment(anchor → 두 번째 점) 방향(deg). triangle/arrowhead 회전에 사용.
// 중복점 skip.
function _calcAnchorAngle(points) {
  if (!Array.isArray(points) || points.length < 2) return 0;
  const first = points[0];
  let next = null;
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p[0] !== first[0] || p[1] !== first[1]) { next = p; break; }
  }
  if (!next) return 0;
  return Math.atan2(next[1] - first[1], next[0] - first[0]) * 180 / Math.PI;
}
window._calcAnnotAnchorAngle = _calcAnchorAngle;

/* ★1013t2C7-pre — 시작점(.annot-anchor) «다시 그리기» 한 벌.
   그리는 자리가 셋이었다: 팩토리(각도 넘김) · 패널 재렌더(넘김) · 끌기 중 기하 갱신(js/annotation-select.js
   _updateBlockGeometry — ★각도를 «안» 넘겼다). 그래서 점·전체·⌘ 끌기 때마다 삼각형/화살촉이 0° 로 그려졌고
   onUp 도 다시 안 그려 그 틀린 방향이 히스토리·저장에 찍혔다(rebindAll 이 고쳐 그려 비멱등).
   ⛔시작점을 그리는 자리는 여기 «한 곳»이다 — 각도 규칙(annotAnchorAngleOf)이 갈라지면 같은 병이 난다.
   points 는 «지금 그릴» 점(끄는 중엔 dataset 보다 앞선다). 모양·크기·색은 dataset 에서 읽는다. */
function annotAnchorAngleOf(block, points) {
  return _calcAnchorAngle(points) + annotAnchorRotOf(block);   // ★1013t2C7 — 자동(선 방향) + 회전
}
/* ★1013t2C7 — 회전 손잡이(.annot-rot-handle · 고른 동안만 산다 · js/annotation-select.js _ensureHandles)의 자리.
   시작점에서 «화살촉이 가리키는 쪽»(그리는 각 + 180°)으로 anchorSize×1.5+14 캔버스 px. */
function annotRotHandlePos(block, points) {
  const eff = (annotAnchorAngleOf(block, points) + 180) * Math.PI / 180;
  const d = _annNum(block.dataset.anchorSize, ANNOT_DEFAULTS.anchorSize) * 1.5 + 14;
  return [points[0][0] + d * Math.cos(eff), points[0][1] + d * Math.sin(eff)];
}
function annotRedrawAnchor(block, points) {
  if (!block || !Array.isArray(points) || points.length < 2) return;
  const svg = block.querySelector('.annot-svg');
  block.querySelectorAll('.annot-anchor').forEach(n => n.remove());
  const rh = block.querySelector('.annot-rot-handle');   // ★1013t2C7 — 회전 손잡이도 같이 따라간다
  if (rh) { const [hx, hy] = annotRotHandlePos(block, points); rh.setAttribute('cx', String(hx)); rh.setAttribute('cy', String(hy)); }
  const ds = block.dataset;
  const shape = ds.anchorShape || ANNOT_DEFAULTS.anchorShape;
  if (!svg || shape === 'none') return;
  const html = _renderAnchorSVG(shape, _annNum(ds.anchorSize, ANNOT_DEFAULTS.anchorSize), points[0][0], points[0][1],
    ds.strokeColor || ANNOT_DEFAULTS.strokeColor, annotAnchorAngleOf(block, points));
  if (!html) return;
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  tmp.innerHTML = html;
  const node = tmp.firstElementChild;
  if (!node) return;
  // 선 다음 · 손잡이 앞(손잡이가 위에 그려져야 눌린다)
  const firstHandle = svg.querySelector('.annot-handle');
  if (firstHandle) svg.insertBefore(node, firstHandle); else svg.appendChild(node);
}
Object.assign(window, { annotAnchorAngleOf, annotRedrawAnchor, annotRotHandlePos });

function makeAnnotationBlock(opts = {}) {
  // backward compat: ax/ay/lx/ly 입력 지원
  let points = opts.points;
  if (!Array.isArray(points) || points.length < 2) {
    const ax = Number(opts.ax) || 0;
    const ay = Number(opts.ay) || 0;
    const lx = Number(opts.lx) || 0;
    const ly = Number(opts.ly) || 0;
    points = [[ax, ay], [lx, ly]];
  } else {
    points = points.map(p => [Number(p[0]) || 0, Number(p[1]) || 0]);
  }
  const last = points[points.length - 1];
  const first = points[0];

  const strokeColor      = opts.strokeColor      ?? ANNOT_DEFAULTS.strokeColor;
  const strokeWidth      = opts.strokeWidth      ?? ANNOT_DEFAULTS.strokeWidth;
  const lineStyle        = opts.lineStyle        ?? ANNOT_DEFAULTS.lineStyle;
  const anchorShape      = opts.anchorShape      ?? ANNOT_DEFAULTS.anchorShape;
  const anchorSize       = opts.anchorSize       ?? ANNOT_DEFAULTS.anchorSize;
  /* ★★261021 현빈: 「수치입력 ★텍스트 라벨이 좀 ★부자연스러워 보여 ★굳이 텍스트 라벨박스 안에 없어도 될것 같고
       ★수치입력 텍스트 크기도 ★조금만 더 줄여놔줘」
     ⇒ ★치수선일 때만 ★기본값을 ★달리 준다. ⛔사용자가 ★직접 고른 값(opts)은 ★그대로 이긴다. */
  const _dimLabelDefault = (key, fallback) =>
    (opts[key] !== undefined && opts[key] !== null) ? opts[key]
      : (opts.annotKind === 'dim' ? fallback : ANNOT_DEFAULTS[key]);
  const labelFontSize    = _dimLabelDefault('labelFontSize', 14);
  const labelColor       = opts.labelColor       ?? ANNOT_DEFAULTS.labelColor;
  const labelBg          = _dimLabelDefault('labelBg', 'transparent');
  const labelBorderColor = opts.labelBorderColor ?? ANNOT_DEFAULTS.labelBorderColor;
  const text             = opts.text             ?? ANNOT_DEFAULTS.text;
  /* ★1017t1h3 — 부분 서식 HTML. ★받은 값을 ★그대로 믿지 않는다: ★거른 뒤 ★«서식이 남았을 때»만 든다.
     ⇒ 키가 없던 옛 저장본은 `''` 이고, 아래 dataset·렌더 ★두 갈래가 ★예전 그대로 돈다. */
  const labelHtml        = annotLabelHtmlToStore(annotLabelHtml(opts.labelHtml ?? ''));
  const labelMode        = opts.labelMode        ?? ANNOT_DEFAULTS.labelMode;
  const labelImageSrc    = opts.labelImageSrc    ?? ANNOT_DEFAULTS.labelImageSrc;
  const labelImageSize   = opts.labelImageSize   ?? ANNOT_DEFAULTS.labelImageSize;
  const labelImageRadius = opts.labelImageRadius ?? ANNOT_DEFAULTS.labelImageRadius;
  const labelBorderStyle = opts.labelBorderStyle ?? ANNOT_DEFAULTS.labelBorderStyle;
  const labelBorderWidth = _dimLabelDefault('labelBorderWidth', 0);
  const labelPad         = opts.labelPad         ?? ANNOT_DEFAULTS.labelPad;   // ★1017t1h5
  const labelWidth       = annotClampLabelBox(opts.labelWidth  ?? ANNOT_DEFAULTS.labelWidth,  'labelWidth');    // ★1013t2C6
  const labelRadius      = annotClampLabelBox(opts.labelRadius ?? ANNOT_DEFAULTS.labelRadius, 'labelRadius');
  const labelCorners     = Array.isArray(opts.labelCorners) && opts.labelCorners.length === 4 ? opts.labelCorners.map((v) => annotClampLabelBox(v, 'labelRadius') ?? 0) : null;   // 모서리 따로(7-3 · 리뷰 ❷) — 재생성(리로드·⌘Z·점 끌기)도 네 값
  const labelDx          = _annClampOff(opts.labelDx ?? 0, 'labelDx');   // ★1013t1A3
  const labelDy          = _annClampOff(opts.labelDy ?? 0, 'labelDy');
  const anchorRot        = _annWrapRot(opts.anchorRot ?? 0);           // ★1013t2C7

  const block = document.createElement('div');
  block.className = 'annotation-block';
  block.dataset.type = 'annotation';
  block.id = genId('ant');

  /* ★[F2 · 2026-09-22] 「복원한 결과 = 복원의 입력」 — 여기서 «미리» 써 둬야 하는 여섯 줄.
     rebindAll(js/io/save-load.js, annotation 재구성)이 복원·페이지전환 «뒤»에 이 여섯을 그대로
     다시 쓴다. 그런데 삽입 시점의 블럭엔 없어서, ⌘Z 한 번만 지나면 «복원 직후 라이브 ≠ 방금
     복원한 스냅샷»(차이 = 이 style 속성 98바이트)이 되고 다음 표본이 칸을 하나 더 만든다.
     그 칸의 ⌘Z 는 화면을 못 바꾼다 — 값이 css/editor-blocks.css:2877 .annotation-block 과
     «같은 값»이라 눈에 보이는 차이가 애초에 없기 때문이다(도형의 T-131 ⑧ 과 같은 병, 다른 자리).
     ⛔순서를 바꾸지 마라 — rebindAll 이 쓰는 순서와 같아야 직렬화 문자열이 같다.
     ⛔CSS 에 있다고 지우지도 마라 — 내보낸 HTML 은 앱 CSS 를 안 싣는다(js/io/export-html.js:152). */
  block.style.position = 'absolute';
  block.style.left = '0'; block.style.top = '0';
  block.style.width = '100%'; block.style.height = '100%';
  block.style.pointerEvents = 'none';

  // dataset 저장
  block.dataset.points           = JSON.stringify(points);
  block.dataset.anchorX          = String(first[0]); // backward compat
  block.dataset.anchorY          = String(first[1]);
  block.dataset.labelX           = String(last[0]);
  block.dataset.labelY           = String(last[1]);
  block.dataset.text             = text;
  block.dataset.strokeColor      = strokeColor;
  block.dataset.strokeWidth      = String(strokeWidth);
  block.dataset.anchorShape      = anchorShape;
  block.dataset.anchorSize       = String(anchorSize);
  block.dataset.labelFontSize    = String(labelFontSize);
  block.dataset.labelColor       = labelColor;
  block.dataset.labelBg          = labelBg;
  block.dataset.labelBorderColor = labelBorderColor;
  block.dataset.labelMode        = labelMode;
  block.dataset.labelBorderStyle = labelBorderStyle;
  block.dataset.labelBorderWidth = String(labelBorderWidth);
  if (labelMode === 'image') {
    block.dataset.labelImageSrc    = labelImageSrc;
    block.dataset.labelImageSize   = String(labelImageSize);
    block.dataset.labelImageRadius = String(labelImageRadius);
  }
  if (labelDx !== 0) block.dataset.labelDx = String(labelDx);   // ★1013t1A3 — 0 이면 키 없음(= 자동 배치)
  if (labelDy !== 0) block.dataset.labelDy = String(labelDy);
  if (anchorRot !== 0) block.dataset.anchorRot = String(anchorRot);   // ★1013t2C7 — 0 이면 키 없음(= 자동 방향)
  if (labelPad != null) block.dataset.labelPad = String(labelPad);   // ★1017t1h5 — null 이면 키 없음(= CSS 기본 4px 8px 유지)
  if (labelMode !== 'image' && labelWidth != null) block.dataset.labelWidth = String(labelWidth);     // ★1013t2C6 — null 이면 키 없음(= 글 길이)
  if (labelMode !== 'image' && labelRadius != null) block.dataset.labelRadius = String(labelRadius);  // ★1013t2C6 — null 이면 키 없음(= CSS 4px)
  if (labelMode !== 'image' && labelCorners) writeCorners(block.dataset, 'labelRadius', labelCorners);   // 모서리 따로(7-3 · 리뷰 ❷)
  /* ★1017t1h3 — 서식이 ★없으면 키를 ★안 단다(= 옛 저장본과 ★같은 바이트). 이미지 모드엔 ★글이 없다.
     ⛔순서는 ANNOT_DATA_KEYS 의 ★마지막과 ★같아야 한다(위 F2 주석 — 직렬화 문자열이 갈리면 ⌘Z 유령 칸이 난다). */
  /* ★★t3-01 — ★표식이 ★있을 때만 ★다른 그림을 낸다. ⛔없으면 ★아래가 ★예전 그대로다(회귀 0 · 검사가 그 축을 잰다). */
  const annotKind  = opts.annotKind  ?? ANNOT_DEFAULTS.annotKind;
  const isDim      = annotKind === 'dim';
  const dimShowExt = (opts.dimShowExt ?? ANNOT_DEFAULTS.dimShowExt) !== false;
  const dimAxis    = (opts.dimAxis === 'h' || opts.dimAxis === 'v') ? opts.dimAxis : ANNOT_DEFAULTS.dimAxis;
  const dimOffset  = opts.dimOffset  ?? ANNOT_DEFAULTS.dimOffset;
  const dimSlide   = opts.dimSlide   ?? ANNOT_DEFAULTS.dimSlide;
  const dimGap     = opts.dimGap     ?? ANNOT_DEFAULTS.dimGap;
  const dimOver    = opts.dimOver    ?? ANNOT_DEFAULTS.dimOver;
  const dimLabelLift = opts.dimLabelLift ?? ANNOT_DEFAULTS.dimLabelLift;
  const dimUnit = opts.dimUnit ?? ANNOT_DEFAULTS.dimUnit;
  const dimExtStyle = opts.dimExtStyle ?? ANNOT_DEFAULTS.dimExtStyle;
  const dimA = _annPtOf(opts.dimA);
  const dimB = _annPtOf(opts.dimB);
  const dimGeo = (isDim && typeof window !== 'undefined' && typeof window.annotDimGeometry === 'function')
    ? window.annotDimGeometry(points, { dimAxis, dimOffset, dimSlide, dimGap, dimOver, dimLabelLift, dimA, dimB })
    : null;
  /* ⚠️`isDim` 인데 `dimGeo` 가 ∅ = 기하 파일(js/blocks/annot-dim-geometry.js)이 ★안 실렸다.
     ⛔dataset 에 ★진단 칸을 만들지 않는다 — ANNOT_DATA_KEYS 명부가 ★닫혀 있고(N3 검사),
       ★진단은 ★라운드트립 「값」이 ★아니다. ⇒ ★한 번 소리치고, ★적재는 ★검사가 잠근다(G1).
     ★조용히 기존 꼴로 떨어지면 「켰는데 그대로다」의 ★까닭이 ★안 보인다 — 그래서 warn 이다. */
  if (isDim && !dimGeo && typeof console !== 'undefined' && !_dimWarned) {
    _dimWarned = true;
    console.warn('[annot] annotKind=dim 인데 window.annotDimGeometry 가 없다 — js/blocks/annot-dim-geometry.js 가 안 실렸다(index.html)');
  }

  /* ★★t3-01 — ★치수선 칸을 ★dataset 에 쓴다. ⛔안 쓰면 ★리로드·⌘Z 복원에서 ★기존 어노테이션으로 돌아간다.
     ⛔순서는 ★`labelHtml` ★앞이다 — 그 키가 ★「맨 끝」이어야 한다는 단언이 ★따로 있다(1017t1h3 · :379 까닭).
     ★`isDim` 이 아니면 ★키를 ★하나도 달지 않는다 ⇒ 옛 저장본·기존 어노테이션은 ★한 글자도 안 달라진다. */
  if (isDim) {
    block.dataset.annotKind  = 'dim';
    block.dataset.dimAxis    = dimAxis;
    block.dataset.dimOffset  = String(dimOffset);
    block.dataset.dimSlide   = String(dimSlide);
    block.dataset.dimGap     = String(dimGap);
    block.dataset.dimOver    = String(dimOver);
    block.dataset.dimShowExt = dimShowExt ? '1' : '0';
    block.dataset.dimLabelLift = String(dimLabelLift);
    /* ⛔∅ 면 ★키를 ★안 단다 — 「아직 안 끌었다」와 「0,0 으로 끌었다」를 ★가른다 */
    block.dataset.dimUnit = dimUnit;
    block.dataset.dimExtStyle = dimExtStyle;
    if (dimA) block.dataset.dimA = JSON.stringify(dimA); else delete block.dataset.dimA;
    if (dimB) block.dataset.dimB = JSON.stringify(dimB); else delete block.dataset.dimB;
  }

  if (lineStyle === 'dashed' || lineStyle === 'dotted') block.dataset.lineStyle = lineStyle;   // 실선 = 키 없음(옛 바이트) · 순서 = labelHtml 바로 앞(ANNOT_DATA_KEYS 와 같은 순서 · labelHtml 은 맨 끝 그대로 — 1017t1h3 H5)
  if (labelMode !== 'image' && labelHtml) block.dataset.labelHtml = labelHtml;

  const ptsAttr = points.map(p => `${p[0]},${p[1]}`).join(' ');
  const anchorAngle = _calcAnchorAngle(points) + anchorRot;   // ★1013t2C7 — annotAnchorAngleOf 와 같은 산식(F2 멱등)
  const anchorSvg = _renderAnchorSVG(anchorShape, anchorSize, first[0], first[1], strokeColor, anchorAngle);
  // 이미지 원형(라운드 50% 또는 충분히 큰 라운드) 모드면 라벨 중앙에 부착 — 원에 모서리 없으니 중앙이 자연스러움
  const isImgCircleish = labelMode === 'image' && (parseFloat(labelImageRadius) || 0) >= 25;
  /* ★★t3-01 — ★라벨 자리는 ★치수선 ★중심이다. ⛔`points[last]` 가 ★아니다
     (annotation-select.js:190-192 가 last 를 쓰는 그 함정 — 단위 검사 D6 가 ★중심≠마지막점을 단언한다).
     ★★261021 현빈 지적 뒤 정정 — ★정확히는 ★`labelAt` 이다(중점에서 ★선 바깥으로 띄운 자리).
       ★`mid` 에 그대로 두면 ★문자가 ★치수선에 ★겹친다. */
  const labelPos = dimGeo ? (dimGeo.labelAt || dimGeo.mid) : last;
  const labelTf = dimGeo ? 'translate(-50%,-50%)'
    : (isImgCircleish ? 'translate(-50%,-50%)' : _calcLabelTransform(points));
  // 이미지 모드 + radius > 0이면 라벨박스 padding 0 + border-radius 동기화 → 이미지+테두리가 같은 모양
  const imgWrapping = labelMode === 'image' && (parseFloat(labelImageRadius) || 0) > 0;
  let labelStyle = `left:${labelPos[0]}px;top:${labelPos[1]}px;`
    + `transform:${labelTf};`
    + `font-size:${labelFontSize}px;`
    + `color:${escHtml(labelColor)};`   // 넷 = 저장본 값 → style 속성(이스케이프)
    + `background:${escHtml(labelBg)};`
    + `border-color:${escHtml(labelBorderColor)};`
    + `border-style:${escHtml(labelBorderStyle)};`
    + `border-width:${labelBorderWidth}px;`;
  if (imgWrapping) {
    const r = Math.max(0, Math.min(50, parseFloat(labelImageRadius) || 0));
    labelStyle += `padding:0;border-radius:${r}%;overflow:hidden;`;
  } else if (labelPad != null) {
    // ★1017t1h5 — 사용자가 「여백」을 건드렸을 때만 사방 동일 padding 으로 CSS 기본(4px 8px)을 이긴다.
    labelStyle += `padding:${labelPad}px;`;
  }
  /* ★1013t2C6 — 너비·모서리. 순서 = annotApplyLabelBox 가 쓰는 순서(width · box-sizing · white-space · border-radius) */
  if (labelMode !== 'image' && labelWidth != null) labelStyle += `width:${labelWidth}px;box-sizing:border-box;white-space:pre-wrap;`;
  if (labelMode !== 'image' && labelCorners) labelStyle += `border-radius:${cornersCss(labelCorners)};`;
  else if (labelMode !== 'image' && labelRadius != null) labelStyle += `border-radius:${labelRadius}px;`;
  // ★1013t1A3 — 개별 위치는 «맨 끝»(annotApplyLabelOffset 과 같은 자리)
  if (labelDx !== 0 || labelDy !== 0) labelStyle += `translate:${labelDx}px ${labelDy}px;`;
  const labelInner = _renderAnnotLabelInner(labelMode, { text, labelImageSrc, labelImageSize, labelImageRadius });
  const labelExtraClass = labelMode === 'image' ? ' annot-label-image' : '';
  /* ★★t3-01 — 치수선 그림. ★폴리라인 ★대신 ⑴치수선 ⑵보조선 둘 ⑶★양끝 파이프(각도는 기하가 센다).
     ★기존 경로는 ★앵커를 ★첫 점에만 건다(anchorSvg) — ★여기선 ★양끝 둘이다. */
  const dimSvg = dimGeo ? _renderDimSVG(dimGeo, { strokeColor, strokeWidth, anchorShape, anchorSize, dimShowExt, dimExtStyle }) : '';
  block.innerHTML = `
    <svg class="annot-svg" xmlns="http://www.w3.org/2000/svg">
      ${dimGeo ? dimSvg : `<polyline class="annot-line" points="${ptsAttr}" fill="none" stroke="${escHtml(strokeColor)}" stroke-width="${strokeWidth}"${_annotDashAttr(lineStyle, strokeWidth)} stroke-linejoin="round" stroke-linecap="round"/>
      ${anchorSvg}`}
    </svg>
    <div class="annot-label${labelExtraClass}" contenteditable="false" style="${labelStyle}">${labelInner}</div>`;
  /* ★1013t2C6 — 글은 «항상 글자»로 넣는다(textContent). 예전엔 innerHTML 에 날로 넣어
     라벨에 `<b>x</b>` 를 치면 다시 그릴 때(rebindAll · 리로드 · ⌘Z 복원) 태그가 됐다.
     줄바꿈(\n)은 글자 그대로 두고 CSS(white-space: pre)가 줄로 그린다.
     ★★1017t1h3 — ★그 금지는 ★그대로다. 달라진 것은 ★«부분 서식이 ★있을 때»의 ★한 갈래뿐이고,
       그때 넣는 것도 ★날것이 아니라 ★`annotLabelHtml` 로 ★다시 거른 ★마크업이다(위 머리말).
       ⇒ 서식 ★없으면 ★이 줄은 ★예전과 ★한 글자도 다르지 않다. */
  if (labelMode !== 'image') {
    const labelEl = block.querySelector('.annot-label');
    if (labelHtml) labelEl.innerHTML = labelHtml;
    else labelEl.textContent = text;
  }
  return block;
}
window.makeAnnotationBlock = makeAnnotationBlock;

/* ★1013t1A3-pre — 「dataset → makeAnnotationBlock 의 opts」 한 벌.
   읽는 자리가 둘이었다(js/io/save-load.js rebindAll · js/props/prop-annotation.js _readState)인데
   rebindAll 쪽이 labelMode · labelImageSrc/Size/Radius · labelBorderStyle/Width 여섯을 «안 읽어»,
   리로드·⌘Z 복원(둘 다 rebindAll)마다 라벨이 기본값으로 다시 그려졌다
   (2026-10-13 실측: 선 스타일=대시 → 리로드 → dataset dashed · 화면 solid).
   ⛔새 칸을 더하면 «여기 한 곳»에만 더한다 — 두 자리가 다시 갈라지면 같은 병이 난다. */
const _annNum = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
/* ★t3-01 — dataset 의 `"[x,y]"` 를 점으로. ⛔깨진 글은 ★∅ 로 떨어뜨린다(조용한 NaN 금지) */
const _annPtOf = (v) => {
  if (!Array.isArray(v) || v.length < 2) return null;
  const x = parseFloat(v[0]), y = parseFloat(v[1]);
  return (Number.isFinite(x) && Number.isFinite(y)) ? [x, y] : null;
};
const _annPt = (raw) => { try { return _annPtOf(JSON.parse(raw || 'null')); } catch (_) { return null; } };
function annotPropsFromDataset(block) {
  const ds = block.dataset, D = ANNOT_DEFAULTS;
  let points = null;
  try { points = JSON.parse(ds.points || 'null'); } catch (_) { points = null; }
  if (!Array.isArray(points) || points.length < 2) {
    points = [[_annNum(ds.anchorX, 0), _annNum(ds.anchorY, 0)], [_annNum(ds.labelX, 0), _annNum(ds.labelY, 0)]];
  } else {
    points = points.map(p => [Number(p[0]) || 0, Number(p[1]) || 0]);
  }
  const label = block.querySelector('.annot-label');
  const labelMode = ds.labelMode === 'image' ? 'image' : 'text';
  return {
    points,
    text:             ds.text || (label && labelMode === 'text' ? (label.textContent || '').trim() : '') || D.text,
    /* ★1017t1h3 — ★안 읽으면 리로드·⌘Z 복원(둘 다 rebindAll)마다 ★부분 서식이 사라진다(labelDx 가 밟은 그 함정).
       ⛔라이브 DOM(`label.innerHTML`)으로 ★폴백하지 않는다 — 평문 저장본의 ★`<` 가 ★태그로 되살아나는 길이 된다(1013t2C6). */
    labelHtml:        ds.labelHtml || '',
    strokeColor:      ds.strokeColor      || D.strokeColor,
    strokeWidth:      _annNum(ds.strokeWidth, D.strokeWidth),
    anchorShape:      ds.anchorShape      || D.anchorShape,
    anchorSize:       _annNum(ds.anchorSize, D.anchorSize),
    labelFontSize:    _annNum(ds.labelFontSize, D.labelFontSize),
    labelColor:       ds.labelColor       || D.labelColor,
    labelBg:          ds.labelBg          || D.labelBg,
    labelBorderColor: ds.labelBorderColor || D.labelBorderColor,
    labelMode,
    labelImageSrc:    ds.labelImageSrc    || '',
    labelImageSize:   parseInt(ds.labelImageSize, 10) || D.labelImageSize,
    labelImageRadius: _annNum(ds.labelImageRadius, D.labelImageRadius),
    labelBorderStyle: ds.labelBorderStyle || D.labelBorderStyle,
    labelBorderWidth: _annNum(ds.labelBorderWidth, D.labelBorderWidth),
    labelPad:         (ds.labelPad != null && ds.labelPad !== '') ? _annNum(ds.labelPad, D.labelPad) : D.labelPad,   // ★1017t1h5 — 키 없으면 null(CSS 기본)
    labelWidth:       annotClampLabelBox(ds.labelWidth, 'labelWidth'),     // ★1013t2C6 — 키 없으면 null(글 길이)
    labelRadius:      annotClampLabelBox(ds.labelRadius, 'labelRadius'),   // ★1013t2C6 — 키 없으면 null(CSS 4px · 옛 저장본)
    labelCorners:     readCorners(ds, 'labelRadius')?.map((v) => annotClampLabelBox(v, 'labelRadius') ?? 0) || null,   // 모서리 따로(7-3 · 리뷰 ❷)
    labelDx:          annotLabelOffsetOf(block).dx,   // ★1013t1A3 — 안 읽으면 리로드·⌘Z 복원 때 오프셋이 화면에서 사라진다
    labelDy:          annotLabelOffsetOf(block).dy,
    anchorRot:        annotAnchorRotOf(block),        // ★1013t2C7 — 안 읽으면 리로드·⌘Z 복원 때 회전이 사라진다
    /* ★★t3-01 — ★여기 안 읽으면 ★리로드·⌘Z 복원마다 ★치수선이 ★기존 어노테이션으로 ★되돌아간다
       (labelDx·anchorRot 가 밟은 ★그 함정이다 — 위 머리말 「새 칸을 더하면 여기 한 곳에만」). */
    annotKind:        ds.annotKind === 'dim' ? 'dim' : D.annotKind,
    dimAxis:          (ds.dimAxis === 'h' || ds.dimAxis === 'v') ? ds.dimAxis : D.dimAxis,
    dimOffset:        _annNum(ds.dimOffset, D.dimOffset),
    dimSlide:         _annNum(ds.dimSlide,  D.dimSlide),
    dimGap:           _annNum(ds.dimGap,    D.dimGap),
    dimOver:          _annNum(ds.dimOver,   D.dimOver),
    dimShowExt:       ds.dimShowExt === '0' ? false : D.dimShowExt,
    dimExtStyle:      ds.dimExtStyle || D.dimExtStyle,
    dimLabelLift:     _annNum(ds.dimLabelLift, D.dimLabelLift),
    dimUnit:          ds.dimUnit || D.dimUnit,
    dimA:             _annPt(ds.dimA),
    dimB:             _annPt(ds.dimB),
    lineStyle:        (ds.lineStyle === 'dashed' || ds.lineStyle === 'dotted') ? ds.lineStyle : D.lineStyle,
  };
}
window.annotPropsFromDataset = annotPropsFromDataset;
/* 주석 선 꼴 → stroke-dasharray(굵기에 비례 · 치수 보조선 _renderDimSVG 와 같은 비 · 끝 round 라 점선은 둥근 점) · 실선 = '' */
function annotLineDash(style, sw) {
  const w = Number(sw) || 1;
  return style === 'dashed' ? `${(w * 4).toFixed(1)} ${(w * 3).toFixed(1)}` : style === 'dotted' ? `${(w * 0.1).toFixed(2)} ${(w * 2.4).toFixed(1)}` : '';
}
function _annotDashAttr(style, sw) { const d = annotLineDash(style, sw); return d ? ` stroke-dasharray="${d}"` : ''; }
window.annotLineDash = annotLineDash;
/* rebindAll 이 fresh 블럭에서 «되돌려 쓰는» dataset 키 — 팩토리가 쓰는 키 전부(순서 = 팩토리 순서). */
/* ★★t3-01 — 치수선 칸 일곱('annotKind'~'dimShowExt')을 ★labelHtml ★앞에 넣었다.
   ★순서 = 팩토리가 dataset 에 쓰는 순서여야 한다(:379 까닭 — 직렬화 문자열이 갈리면 ⌘Z 유령 칸).
   ⛔이 명부에 안 넣으면 save-load.js 의 rebindAll 이 ★안 되돌려 ★리로드·⌘Z 에서 ★조용히 사라진다.
   ⛔⛔이 배열 ★안에 ★주석을 넣지 마라 — tests/unit/annot-data-keys-closed.test.mjs 가 이 리터럴을
     ★JSON.parse 로 읽는다(2026-10-21 에 ★그 함정을 밟아 ★두 벌이 SyntaxError 로 빨개졌다). */
const ANNOT_DATA_KEYS = ['points', 'anchorX', 'anchorY', 'labelX', 'labelY', 'text', 'strokeColor', 'strokeWidth',
  'anchorShape', 'anchorSize', 'labelFontSize', 'labelColor', 'labelBg', 'labelBorderColor', 'labelMode',
  'labelBorderStyle', 'labelBorderWidth', 'labelImageSrc', 'labelImageSize', 'labelImageRadius', 'labelDx', 'labelDy', 'anchorRot', 'labelPad', 'labelWidth', 'labelRadius', 'labelRadiusTl', 'labelRadiusTr', 'labelRadiusBr', 'labelRadiusBl',
  'annotKind', 'dimAxis', 'dimOffset', 'dimSlide', 'dimGap', 'dimOver', 'dimShowExt', 'dimLabelLift', 'dimUnit', 'dimExtStyle', 'dimA', 'dimB',
  'lineStyle', 'labelHtml'];   // ★1017t1h3 — 팩토리가 «맨 끝»에 쓴다(순서 = 팩토리 순서)
window.ANNOT_DATA_KEYS = ANNOT_DATA_KEYS;

// 라벨박스 내부 컨텐츠 — text 모드 = 텍스트, image 모드 = <img> 또는 체크패턴 placeholder
function _renderAnnotLabelInner(mode, { text, labelImageSrc, labelImageSize, labelImageRadius }) {
  if (mode === 'image') {
    const size  = parseInt(labelImageSize)   || ANNOT_DEFAULTS.labelImageSize;
    const rPct  = Math.max(0, Math.min(50, parseFloat(labelImageRadius) || 0));
    const rCss  = rPct + '%';
    if (!labelImageSrc) {
      // 다른 asset/icon-circle 블록과 동일한 체커보드 placeholder
      return `<div class="annot-label-img-placeholder" style="width:${size}px;height:${size}px;border-radius:${rCss};background:${checkerBgBigColors('16px')};display:flex;align-items:center;justify-content:center;color:#888;font-size:11px;"></div>`;
    }
    return `<img class="annot-label-img" src="${safeImgSrc(labelImageSrc)}" style="width:${size}px;height:${size}px;border-radius:${rCss};display:block;object-fit:cover;" draggable="false">`;
  }
  /* ★1013t2C6 — text 모드 글은 makeAnnotationBlock 이 넣는다(⛔여기서 innerHTML 로 되돌리지 마라 · 이스케이프 사본도 만들지 마라).
     ★1017t1h3 — 그 자리는 이제 ★두 갈래다: 서식 없으면 ★textContent(예전 그대로) · 있으면 ★거른 labelHtml.
       ⛔그래도 ★이 함수는 ★글을 ★안 뱉는다 — ★여기서 뱉으면 `${labelInner}` 로 ★템플릿에 박혀 ★날것이 된다(그게 1013t2C6 의 병이다). */
  return '';
}
window._renderAnnotLabelInner = _renderAnnotLabelInner;

/* ★1013t2C6 — 라벨 글 «확정 값» 한 벌. 편집 확정(annotation-select.js annotBeginLabelEdit)이 쓴다.
   innerText 로 읽은 값을 받는다(<br>·<div> 잔재도 \n 으로 — textContent 는 <br> 을 잃는다).
   \r\n → \n · 제어문자(\t·\n 빼고) 걷기 · 폭 0 공백 걷기 · 앞뒤 빈 줄 trim(스티커 글과 같다). */
function annotNormalizeText(raw) {
  return stripCtlChars(String(raw ?? '').replace(/\r\n?/g, '\n')).replace(/\u200B/g, '').trim();
}
window.annotNormalizeText = annotNormalizeText;

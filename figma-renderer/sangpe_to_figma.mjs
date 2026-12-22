#!/usr/bin/env node
/**
 * sangpe-design-v1 JSON → Figma 변환기 v4
 * - 선택된 섹션만 업로드 지원
 * - section.figmaId 가 있으면 해당 프레임 삭제 후 같은 Y 위치에 재생성 (update)
 * - section.figmaId 가 없으면 신규 생성 (upload)
 * - 각 섹션 완료 시 SECTION_MAP:{...} 라인 출력 → 호출자가 파싱해 node_map 갱신
 *
 * 사용법: node sangpe_to_figma.mjs <channelId> <jsonPath>
 */

import { readFileSync, writeFileSync, unlinkSync } from 'fs';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import os from 'os';
import { cssGradientToFigmaPaint, meshPaints } from './gradient-paint.mjs';
import { applyTextRanges } from './text-ranges.mjs';
import { cornerRadiusCalls } from './corner-calls.mjs';   // 모서리 따로(7-3)
import { applyFrameBgCrop } from './frame-bg-crop.mjs';   // 0.9.13 288

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CHANNEL   = process.argv[2];
const JSON_PATH = process.argv[3];

if (!CHANNEL || !JSON_PATH) {
  console.error('Usage: node sangpe_to_figma.mjs <channelId> <jsonPath>');
  process.exit(1);
}

const FIGMA_CMD = path.join(__dirname, 'figma_cmd.mjs');

// ─── Figma 커맨드 ────────────────────────────────────────────────
// opts: { timeout } (ms)
function run(command, params, opts = {}) {
  const paramsStr  = JSON.stringify(params);
  const spawnMs    = (opts.timeout || 15000) + 3000; // spawnSync는 ws timeout보다 여유 있게
  const timeoutArg = String(opts.timeout || 8000);

  let args;
  let tmpFile = null;

  // CLI 인수 크기 한계(~2MB) 초과 시 임시 파일로 전달
  if (paramsStr.length > 100000) {
    tmpFile = path.join(os.tmpdir(), `figma_params_${Date.now()}.json`);
    writeFileSync(tmpFile, paramsStr);
    args = [FIGMA_CMD, '--channel', CHANNEL, '--command', command,
            '--params-file', tmpFile, '--timeout', timeoutArg];
  } else {
    args = [FIGMA_CMD, '--channel', CHANNEL, '--command', command,
            '--params', paramsStr, '--timeout', timeoutArg];
  }

  const result = spawnSync('node', args, { encoding: 'utf-8', timeout: spawnMs });

  if (tmpFile) { try { unlinkSync(tmpFile); } catch {} }

  if (result.error) throw result.error;
  if (command === 'delete_node') _noteTopNode(command, params, null);
  // delete_node 등 반환값 없는 커맨드는 파싱 경고 생략
  if (!result.stdout?.trim()) return null;
  try {
    const out = JSON.parse(result.stdout);
    if (command !== 'delete_node') _noteTopNode(command, params, out);
    return out;
  } catch {
    console.error(`  ⚠️  [${command}] 파싱 실패:`, result.stdout?.slice(0, 80));
    return null;
  }
}

// ─── 색상 (hex / rgb() → {r,g,b,a}) ─────────────────────────────
/* ★표준 Stroke 4-3 — CSS 테두리 → Figma stroke(플러그인 set_stroke_color · 면별 sides → strokeTop/Right/Bottom/LeftWeight · align INSIDE = CSS border-box)
 *  border 꼴 둘: ⓐ {width, color, style, sides?}(프레임·모달·에셋) ⓑ {top:{width,color,style}|null, …}(그리드 블럭 외곽선 G17) · 없거나 굵기 0 = 아무것도 안 함(옛 명령 그대로)
 *  ⚠️점선(dashed/dotted)은 아직 굵기·색만(Figma dashPattern = 다음 칸 · 계약 §4c 남은 칸) */
function _strokeOf(border) {
  if (!border || typeof border !== 'object') return null;
  if (typeof border.width === 'number') {
    if (!(border.width > 0)) return null;
    const sd = border.sides && typeof border.sides === 'object' ? border.sides : null;
    return { color: border.color, weight: border.width, sides: sd, style: border.style };
  }
  const sides = {}; let color = null, max = 0;
  for (const k of ['top', 'right', 'bottom', 'left']) { const b = border[k]; const w = b && b.width > 0 ? b.width : 0; sides[k] = w; if (w > 0) { color = color || b.color; max = Math.max(max, w); } }
  const style = ['top', 'right', 'bottom', 'left'].map((k) => border[k] && border[k].width > 0 && border[k].style).find(Boolean) || 'solid';
  return max > 0 ? { color, weight: max, sides, style } : null;
}
function applyBorder(nodeId, border) {
  const st = _strokeOf(border);
  if (!st || !nodeId) return;
  /* ★점선(Stroke 마지막 칸 · 지디 261124) — CSS dashed = [3w, 2w] · dotted = [w, w](js/stroke-look.js derivedDash · vector _dashArray 와 같은 식) · 실선이면 인자 없음(옛 명령 그대로) · 옛 플러그인은 무시 = 실선 */
  /* ★점(dotted · 미카사 261124 실측: [w,w] + 끝 NONE = Figma 에서 «네모 토막» · 앱은 둥근 점) → [0, 2w] + strokeCap ROUND(Figma 둥근 점 관례) · 대시는 그대로 · 옛 플러그인 = 둘 다 무시 = 실선(지금 꼴) */
  const w = st.weight, dash = st.style === 'dashed' ? [3 * w, 2 * w] : st.style === 'dotted' ? [0, 2 * w] : null;
  run('set_stroke_color', { nodeId, color: hex(st.color || '#000000'), strokeWeight: st.weight, ...(st.sides ? { sides: st.sides } : {}), align: 'INSIDE', ...(dash ? { dashPattern: dash } : {}), ...(st.style === 'dotted' ? { strokeCap: 'ROUND' } : {}) });
}

/* F7 표준 Fill 숨김(지디 261124 · 시트 0.9.14 82행 FIGMA-PLUGIN-REIMPORT-F7-01) — 내보내기 fillHidden 이면 그 칠 페인트만 visible:false(색·종류 그대로 = Figma 에서 칠 눈을 다시 켜면 돌아옴)
   플러그인 set_node_properties fillsVisible(691fc4c83) · ⛔옛 플러그인은 인자를 조용히 버리고 돌려준 값에 fillsVisible 이 없다 → 한 번만 경고(안내 문구 = FILL_HIDDEN_OLD_PLUGIN_MSG) */
export const FILL_HIDDEN_OLD_PLUGIN_MSG = '⚠️ 숨긴 칠(Fill 눈 끔)이 Figma 에서 보여요 — Figma 플러그인이 옛 판이에요. 플러그인을 다시 불러온(import) 뒤 내보내면 숨긴 칠이 «칠 눈 꺼짐»으로 들어가요.';
let _fillHiddenOldWarned = false;
/* generic 중 «svg 가 곧 몸»인 종류 — 렌더러가 svg 를 그린다(F8 · 옛: vector 만) */
const _SVG_BODY_KINDS = ['vector', 'bridge', 'coupon', 'zoom', 'sticker'];   // sticker = F8b 별(톱니) 몸 — 내보내기가 스티커 svg 는 stk-burst 만 싣는다(둘레 글자 등은 빈 값)
function _hideFills(nodeId) {
  if (!nodeId) return;
  const r = run('set_node_properties', { nodeId, fillsVisible: false });
  if (r && !('fillsVisible' in r) && !_fillHiddenOldWarned) { _fillHiddenOldWarned = true; console.log(`  ${FILL_HIDDEN_OLD_PLUGIN_MSG}`); }
}

function hex(h) {
  if (!h) return { r: 0, g: 0, b: 0, a: 1 };
  // rgb(r, g, b) or rgba(r, g, b, a)
  const rgbMatch = h.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgbMatch) {
    return {
      r: parseFloat(rgbMatch[1]) / 255,
      g: parseFloat(rgbMatch[2]) / 255,
      b: parseFloat(rgbMatch[3]) / 255,
      a: rgbMatch[4] !== undefined ? parseFloat(rgbMatch[4]) : 1,
    };
  }
  if (!h.startsWith('#')) return { r: 1, g: 1, b: 1, a: 1 };
  const clean = h.length === 4
    ? '#' + h[1]+h[1] + h[2]+h[2] + h[3]+h[3]
    : h;
  return {
    r: parseInt(clean.slice(1, 3), 16) / 255,
    g: parseInt(clean.slice(3, 5), 16) / 255,
    b: parseInt(clean.slice(5, 7), 16) / 255,
    a: 1,
  };
}

// ─── CSS text-shadow → Figma DROP_SHADOW effects (네온 글로우 재현) ──
function parseTextShadowToEffects(ts) {
  if (!ts || ts === 'none') return [];
  const parts = ts.split(/,(?![^()]*\))/).map(s => s.trim()).filter(Boolean);
  const effects = [];
  for (const p of parts) {
    const colMatch = p.match(/(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})/);
    if (!colMatch) continue;
    const nums = (p.replace(colMatch[0], '').match(/-?\d*\.?\d+px/g) || []).map(n => parseFloat(n));
    const c = hex(colMatch[0]);
    if (!c) continue;
    // showShadowBehindNode:false — 글자 «모양» 안쪽엔 그림자를 안 비춘다(0919r3 textshadow: 0% 쪽 글자 안이 그림자색으로 메워지던 증상 방지).
    // ⚠️캔버스와 «같은 뜻» 아님(미실측): 캔버스 drop-shadow/SVG 필터는 칠해진 알파 기준이라 0% 쪽에선 그림자도 사라지고
    //   반투명 글자 안쪽으로 그림자가 비친다. 피그마 DROP_SHADOW 는 노드 모양 기준(채움 불투명도 무관)으로 알려져 있어
    //   0% 쪽에도 안 보이는 글자 윤곽을 따라 그림자가 원래 세기로 남을 수 있다 — 피그마 실측 전까지 «불일치 가능»으로 둔다.
    effects.push({ type: 'DROP_SHADOW', color: c, offset: { x: nums[0] || 0, y: nums[1] || 0 },
      radius: nums[2] || 0, spread: 0, visible: true, blendMode: 'NORMAL', showShadowBehindNode: false });
  }
  return effects.slice(0, 8);
}

/* FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 — 보내는 쪽 effects(DROP_SHADOW/INNER_SHADOW · export-figma-json fxEffectsOf)를 그 블럭 «바깥 노드»에 한 번 · 없으면 명령 0(옛 그대로) */
/* 미카사 110 — 바깥 그림자(DROP_SHADOW)는 노드 상자 밖으로 번진다 ⇒ 그 블럭을 싸는 프레임이 블럭 크기로 자르면(Figma 기본 clipsContent true) 안 보인다/잘린다.
   그림자 든 블럭의 감싸개만 안 자르게(키를 붙인다) · 그 밖 블럭 = 키 0(옛 명령 바이트). 안쪽 그림자만이면 자를 것이 없다. */
const _dropNoClip = (block) => (Array.isArray(block?.effects) && block.effects.some((e) => e?.type === 'DROP_SHADOW') ? { clipsContent: false } : {});
const _setFx = (nodeId, block) => { if (nodeId && Array.isArray(block?.effects) && block.effects.length) run('set_effects', { nodeId, effects: block.effects.slice(0, 8) }); };

// ─── textAlign 변환 ──────────────────────────────────────────────
const ALIGN_MAP = { left: 'LEFT', center: 'CENTER', right: 'RIGHT', start: 'LEFT', end: 'RIGHT' };
function toFigmaAlign(align) {
  return ALIGN_MAP[(align || 'left').toLowerCase()] || 'LEFT';
}

// ─── fontWeight → Figma fontStyle 변환 ───────────────────────────
// Pretendard / Noto Sans KR 모두 동일한 스타일명 사용
function toFigmaFontStyle(fontWeight) {
  const w = parseInt(fontWeight) || 400;
  if (w <= 100) return 'Thin';
  if (w <= 200) return 'ExtraLight';
  if (w <= 300) return 'Light';
  if (w <= 400) return 'Regular';
  if (w <= 500) return 'Medium';
  if (w <= 600) return 'SemiBold';
  if (w <= 700) return 'Bold';
  if (w <= 800) return 'ExtraBold';
  return 'Black';
}

// ─── 폰트별 고유 style명 매핑 ────────────────────────────────────
// 일부 폰트는 표준 style명("Regular"/"Medium"…) 대신 고유 명칭을 사용.
// A2Z(커스텀, 시스템 설치) = Figma family "A2Z" + 숫자 prefix style명.
const _FAMILY_STYLE_MAP = {
  'A2Z': {
    'Thin': '1 Thin', 'ExtraLight': '2 ExtraLight', 'Light': '3 Light',
    'Regular': '4 Regular', 'Medium': '5 Medium', 'SemiBold': '6 SemiBold',
    'Bold': '7 Bold', 'ExtraBold': '8 ExtraBold', 'Black': '9 Black',
  },
};
function resolveFamilyStyle(family, style) {
  const m = _FAMILY_STYLE_MAP[family];
  return (m && m[style]) ? m[style] : style;
}

// ─── 폰트 로딩 (실패 시 Noto Sans KR 폴백) ───────────────────────
const _fontCache = {};
function loadFontSafe(family, style) {
  const key = `${family}__${style}`;
  if (_fontCache[key] !== undefined) return _fontCache[key];
  const tryStyle = resolveFamilyStyle(family, style);
  const result = run('load_font_async', { family, style: tryStyle });
  if (result?.success) {
    _fontCache[key] = { family, style: tryStyle };
    return _fontCache[key];
  }
  // 폴백: Noto Sans KR (Figma에서 항상 사용 가능)
  const fallbackStyle = (style === 'Regular' || style === 'Light' || style === 'Thin' || style === 'ExtraLight') ? 'Regular' : 'Bold';
  const fallbackKey = `Noto Sans KR__${fallbackStyle}`;
  if (!_fontCache[fallbackKey]) {
    run('load_font_async', { family: 'Noto Sans KR', style: fallbackStyle });
    _fontCache[fallbackKey] = { family: 'Noto Sans KR', style: fallbackStyle };
  }
  console.log(`  ⚠️  폰트 없음: ${family} ${style} → Noto Sans KR ${fallbackStyle} 사용`);
  _fontCache[key] = _fontCache[fallbackKey];
  return _fontCache[key];
}

// ─── 블록 렌더링 ─────────────────────────────────────────────────
// 빈 에셋/원 placeholder 체커보드 SVG (goditor repeating-conic 36px셀 #d8d8d8/#f0f0f0, 72px타일 — 회차12 현빈 B결정)
function checkerSvg(w, h, ellipse) {
  const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
  const clip = ellipse ? `<clipPath id="ck_cl"><ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}"/></clipPath>` : '';
  const ca = ellipse ? ' clip-path="url(#ck_cl)"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>`
    + `<pattern id="ckp" width="72" height="72" patternUnits="userSpaceOnUse">`
    + `<rect width="72" height="72" fill="#f0f0f0"/><rect width="36" height="36" fill="#d8d8d8"/><rect x="36" y="36" width="36" height="36" fill="#d8d8d8"/>`
    + `</pattern>${clip}</defs><rect width="${W}" height="${H}" fill="url(#ckp)"${ca}/></svg>`;
}

/* ★A4 블럭 불투명도(지디 261124) — block.opacity(0~1)를 그 블럭이 parentId 바로 밑에 만든 노드(들)에 건다
   (플러그인 set_node_properties — 옛 플러그인에도 있다 ⇒ 플러그인 갱신 불필요). 안쪽 블럭(자식 renderBlock)은 제 몫을 따로 건다.
   shortcut: 한 블럭이 parentId 밑에 노드를 여럿 만들면 각자에 걸린다(겹친 자리는 그룹 불투명도와 다르다) — 그런 갈래가 문제되면 감싸는 프레임으로. */
const _opCapture = [];
function _noteTopNode(command, params, out) {
  const cap = _opCapture[_opCapture.length - 1];
  if (!cap) return;
  if (command === 'delete_node') { cap.ids.delete(params?.nodeId); return; }
  if (/^create_/.test(command) && out?.id && params?.parentId === cap.parentId) cap.ids.add(out.id);
}
function renderBlock(block, parentId, x, y, availableWidth) {
  if (!(block?.opacity >= 0 && block.opacity < 1)) return renderBlockInner(block, parentId, x, y, availableWidth);
  const cap = { parentId, ids: new Set() };
  _opCapture.push(cap);
  let h;
  try { h = renderBlockInner(block, parentId, x, y, availableWidth); } finally { _opCapture.pop(); }
  for (const nodeId of cap.ids) run('set_node_properties', { nodeId, opacity: block.opacity });
  return h;
}

// 반환값: 실제 점유 높이(px)
function renderBlockInner(block, parentId, x, y, availableWidth) {

  // ── GAP (빈 프레임 스페이서) ─────────────────────────────────
  if (block.type === 'gap') {
    const frame = run('create_frame', {
      x, y,
      width: availableWidth,
      height: block.height,
      name: 'gap',
      parentId,
    });
    if (frame) {
      run('set_fill_color', { nodeId: frame.id, color: { r: 0, g: 0, b: 0, a: 0 } });
    }
    return block.height;
  }

  // ── ROW (columns) ────────────────────────────────────────────
  if (block.columns) {
    let rowHeight = 0;
    let colX = x;
    for (const col of block.columns) {
      const colW = Math.round(availableWidth * (col.width / 100));
      let colY = y;
      for (const inner of col.blocks) {
        const h = renderBlock(inner, parentId, colX, colY, colW);
        colY += h;
      }
      rowHeight = Math.max(rowHeight, colY - y);
      colX += colW;
    }
    return rowHeight;
  }

  // ── FRAME (free-layout 자유배치 컨테이너) ────────────────────
  if (block.type === 'frame') {
    const fw = block.width || availableWidth;
    const fh = block.height || 0;
    const fx = x + Math.max(0, Math.round((availableWidth - fw) / 2)); // 섹션폭보다 좁으면 중앙
    /* SLIDE-CELL-SHADOW-FIGMA-01(안B · 지디 261121) — 칸 그림자(child.block.shadow · 슬라이드 칸만 싣는다)가 있으면
       바깥 «슬라이드 그림자 여백»(폭 그대로 · 위아래 pad = 가장 큰 blur+|y| · 자름 = 가로만 자르는 캔버스 clip-path inset(−pad 0) 과 같은 뜻)
       안에 슬라이드 프레임(자르기 끔 · 그림자가 칸에 붙어 같이 움직임)을 둔다 · 흐름 높이는 fh 그대로 */
    const pad = Math.max(0, ...(block.children || []).map((ch) => { const s = ch?.block?.shadow; return s ? (+s.blur || 0) + Math.abs(+s.y || 0) : 0; }));
    let wrap = null;
    if (pad > 0) {
      wrap = run('create_frame', { x: fx, y: y - pad, width: fw, height: fh + 2 * pad, name: '슬라이드 그림자 여백', parentId, clipsContent: true });
      if (wrap) run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    }
    const frame = run('create_frame', wrap
      ? { x: 0, y: pad, width: fw, height: fh, name: `frame_${block.id || ''}`, parentId: wrap.id, clipsContent: false }
      : { x: fx, y, width: fw, height: fh, name: ((block.noClip || block.id) && block.name) || `frame_${block.id || ''}`, parentId, ...(((block.noClip && block.clip !== true) || block.clip === false) ? { clipsContent: false } : {}) });   /* 110 — 켬 칸(clip:true) = 키 0(Figma 기본 자름) */   // 12800 — 그리드 칸만 보내는 쪽 이름(A•1 · 사용자 이름) · 그리드 칸(noClip) · 110 보내는 쪽 clip:false(그림자 도형 껍데기) · 둘 다 아니면 키 0
    if (!frame) return fh;
    applyBorder(frame.id, block.border);   // 표준 Stroke 4-3 — 프레임 테두리(없으면 옛 명령 그대로)
    /* 슬라이드 칸 그림자(block.shadow) + 블럭 그림자(block.effects · FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01)를 한 번에(set_effects 는 덮어쓰기라 두 번 ⛔) */
    const _frFx = [...(block.shadow ? [{ type: 'DROP_SHADOW', color: hex(block.shadow.color), offset: { x: 0, y: +block.shadow.y || 0 }, radius: +block.shadow.blur || 0, spread: 0, visible: true, blendMode: 'NORMAL' }] : []), ...(Array.isArray(block.effects) ? block.effects : [])];
    if (_frFx.length) run('set_effects', { nodeId: frame.id, effects: _frFx.slice(0, 8) });
    const bgc = (block.bg || '').trim();
    // 프레임 배경: #hex 뿐 아니라 rgb()/rgba()도 파싱(예: 카드 rgba(255,255,255,.55) — 이전엔 미파싱→투명 드롭으로 카드 사라짐).
    let _fc = null;
    // ★0919 QA: 그라데이션 배경 — «처음 나오는 rgba()» 를 단색으로 칠하면 안 된다(가운데 스탑 색 한 가지가 됐다).
    const _isGradBg = /gradient\s*\(/i.test(bgc);
    const _gPaint = _isGradBg ? cssGradientToFigmaPaint(block.bgGradient, fw, fh) : null;
    if (_isGradBg) _fc = null;
    else if (bgc.startsWith('#')) _fc = hex(bgc);
    else { const _m = bgc.match(/rgba?\(([^)]+)\)/); if (_m) { const _p = _m[1].split(',').map(s => parseFloat(s)); _fc = { r: (_p[0] || 0) / 255, g: (_p[1] || 0) / 255, b: (_p[2] || 0) / 255, a: _p[3] !== undefined ? _p[3] : 1 }; } }
    run('set_fill_color', { nodeId: frame.id, color: _fc || { r: 1, g: 1, b: 1, a: 0 } });
    if (_gPaint) {
      const _gr = run('set_gradient', { nodeId: frame.id, ..._gPaint });
      if (!_gr) console.log(`      ⚠️ frame gradient 실패 → 투명 폴백 ${block.id}`);
    }
    if (block.fillHidden) _hideFills(frame.id);   // F7
    /* 71행 FIGMA-FRAME-BG-IMAGE-MISSING-01 — 프레임 배경 그림(내보내기 bgImg · data: 만) · 색 없으면 프레임 자기 칠 = 그림 · 색 있으면 자식 bgimg_(맨 아래 · 같은 둥글기 · set_image_fill 이 칠을 갈아 끼우니 한 노드에 둘 못 둠)
       맞춤 contain = FIT · 그 밖 FILL · 숨김(F7)은 색만 — 캔버스도 그림 있는 프레임은 색만 끔(css :not([data-bg-img])) */
    if (typeof block.bgImg === 'string' && block.bgImg.startsWith('data:')) {
      const _hasColor = !!_gPaint || !!(_fc && (_fc.a ?? 1) > 0);
      let _imgNode = frame.id;
      if (_hasColor) { const _bi = run('create_frame', { x: 0, y: 0, width: fw, height: fh, name: `bgimg_${block.id || ''}`, parentId: frame.id, clipsContent: true }); if (_bi) { _imgNode = _bi.id; for (const c of cornerRadiusCalls(_bi.id, block.radius, block.corners)) run('set_corner_radius', c); } }
      run('set_image_fill', { nodeId: _imgNode, imageSource: block.bgImg.split(',')[1], sourceType: 'base64', scaleMode: block.bgSize === 'contain' ? 'FIT' : 'FILL' }, { timeout: 25000 });
      applyFrameBgCrop(_imgNode, block, fw, fh, run);   // 0.9.13 288 FIGMA-FRAME-BG-IMAGE-POS-01 — 배경이미지 편집 위치·크기 → CROP(frame-bg-crop.mjs · 편집 안 함 = 명령 0)
    }
    for (const c of cornerRadiusCalls(frame.id, block.radius, block.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3) = 같은 값끼리 corners 가림막 · 없으면 옛 한 값
    if (block.free) {
      for (const ch of (block.children || [])) {
        renderBlock(ch.block, frame.id, ch.x || 0, ch.y || 0, ch.w || fw);
      }
    } else {
      let cy = 0;
      for (const ch of (block.children || [])) {
        const h = renderBlock(ch.block, frame.id, ch.x || 0, cy, ch.w || fw);
        cy += h;
      }
    }
    return fh;
  }

  // ── LABEL GROUP (여러 라벨 가로 배치) ────────────────────────
  if (block.type === 'label-group') {
    const items    = block.items || [];
    const style    = block.style || {};
    const gap      = style.gap      || 10;
    const paddingX = style.paddingX || 20;
    const align    = style.align    || 'left';
    const fontSize = 26;
    const padH = 36, padV = 11;
    const totalH = block.height || (fontSize * 1.4 + padV * 2 + 16);

    const family    = 'Noto Sans KR';
    const fontStyle = 'Bold';
    loadFontSafe(family, fontStyle);

    // 1단계: 모든 아이템 텍스트 너비 사전 측정 (임시 생성 → 측정 → 삭제)
    const measured = [];
    for (const item of items) {
      const tmp = run('create_text', {
        x: 0, y: 0,
        text: item.text || 'Tag',
        fontSize, fontWeight: 700,
        fontColor: hex(item.color || '#ffffff'),
        textAutoResize: 'WIDTH_AND_HEIGHT',
        name: `_tmp_measure_${item.text}`,
        parentId,
      });
      if (!tmp) { measured.push({ textW: fontSize * 3, textH: fontSize * 1.4 }); continue; }
      run('set_font_name', { nodeId: tmp.id, family, style: fontStyle });
      const info  = run('get_node_info', { nodeId: tmp.id });
      const textW = info?.absoluteBoundingBox?.width  || fontSize * (item.text?.length || 3) * 0.65;
      const textH = info?.absoluteBoundingBox?.height || fontSize * 1.4;
      run('delete_node', { nodeId: tmp.id });
      measured.push({ textW: Math.ceil(textW), textH: Math.ceil(textH) });
    }

    // 2단계: 래퍼 프레임 생성 + 오토레이아웃 (HORIZONTAL)
    const primaryAlign = align === 'center' ? 'CENTER' : align === 'right' ? 'MAX' : 'MIN';
    const wrapper = run('create_frame', {
      x, y, width: availableWidth, height: totalH,
      name: `tag-group_${block.id || ''}`,
      parentId,
    });
    if (!wrapper) return totalH;
    run('set_fill_color', { nodeId: wrapper.id, color: { r: 0, g: 0, b: 0, a: 0 } });
    const rowGap = style.rowGap || gap;
    run('set_auto_layout', {
      nodeId: wrapper.id,
      layoutMode: 'HORIZONTAL',
      paddingLeft: paddingX, paddingRight: paddingX,
      paddingTop: 0, paddingBottom: 0,
      itemSpacing: gap,
      counterAxisSpacing: rowGap,
      primaryAxisAlignItems: primaryAlign,
      counterAxisAlignItems: 'CENTER',
      layoutWrap: 'WRAP',
      primaryAxisSizingMode: 'FIXED',
      counterAxisSizingMode: 'AUTO',
    });
    // 너비만 고정, 높이는 AUTO로 Figma가 결정 (2줄 wrap 시 높이가 달라질 수 있음)
    run('resize_node', { nodeId: wrapper.id, width: availableWidth });

    // 3단계: 태그 프레임 생성 (래퍼 자식 — 오토레이아웃이 위치 자동 계산)
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const { textW, textH } = measured[i];
      const boxW = textW + padH * 2;
      const boxH = textH + padV * 2;

      const frame = run('create_frame', {
        x: 0, y: 0,
        width: boxW, height: boxH,
        name: `lgi_${item.text}`,
        parentId: wrapper.id,
      });
      if (!frame) continue;

      run('set_fill_color', { nodeId: frame.id, color: hex(item.bg || '#111111') });
      for (const c of cornerRadiusCalls(frame.id, item.radius, item.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3)
      // 태그 내부 오토레이아웃 — hug content, 텍스트 수정 시 태그 박스 자동 확장
      run('set_auto_layout', {
        nodeId: frame.id,
        layoutMode: 'HORIZONTAL',
        paddingLeft: padH, paddingRight: padH,
        paddingTop: padV, paddingBottom: padV,
        itemSpacing: 0,
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
        primaryAxisSizingMode: 'AUTO',
        counterAxisSizingMode: 'AUTO',
      });

      const textNode = run('create_text', {
        x: 0, y: 0,
        text: item.text || 'Tag',
        fontSize, fontWeight: 700,
        fontColor: hex(item.color || '#ffffff'),
        textAlignHorizontal: 'CENTER',
        textAutoResize: 'WIDTH_AND_HEIGHT',
        name: `lgi_text_${item.text}`,
        parentId: frame.id,
      });
      if (textNode) {
        run('set_font_name', { nodeId: textNode.id, family, style: fontStyle });
      }
    }

    // 태그 생성 후 실제 높이 읽기 (wrap 2줄 시 totalH와 다를 수 있음)
    const wrapperInfo = run('get_node_info', { nodeId: wrapper.id });
    const actualH = wrapperInfo?.absoluteBoundingBox?.height || totalH;

    const preview = items.map(i => i.text).join(' | ');
    console.log(`      · tag-group [${items.length}개] "${preview}"  정렬:${align}  높이:${actualH}px`);
    return actualH;
  }

  // ── LABEL (배경 박스 + 텍스트) ────────────────────────────────
  if (block.type === 'text' && block.variant === 'label' && block.labelBox) {
    const s  = block.style   || {};
    const p  = block.padding || { top: 0, right: 0, bottom: 0, left: 0 };
    const lb = block.labelBox;

    const rawFamily = (s.fontFamily || 'Noto Sans KR').replace(/[\"']/g, '').split(',')[0].trim();
    const fontStyle = toFigmaFontStyle(s.fontWeight);
    const resolvedFont = loadFontSafe(rawFamily, fontStyle);

    // 1. 텍스트 측정용 임시 노드 생성 → 크기 조회 → 삭제
    const tmpNode = run('create_text', {
      x: 0, y: 0,
      text:               block.content,
      fontSize:           s.fontSize   || 26,
      fontWeight:         s.fontWeight || 700,
      fontColor:          hex(s.color  || '#ffffff'),
      textAlignHorizontal: 'CENTER',
      textAutoResize:     'WIDTH_AND_HEIGHT',
      name: `_tmp_label_${block.id}`,
      parentId,
    });
    if (!tmpNode) return (s.fontSize || 26) * 1.4 + (p.top || 0) + (p.bottom || 0);
    run('set_font_name', { nodeId: tmpNode.id, family: resolvedFont.family, style: resolvedFont.style });
    const textInfo = run('get_node_info', { nodeId: tmpNode.id });
    const textW = textInfo?.absoluteBoundingBox?.width  || 100;
    const textH = textInfo?.absoluteBoundingBox?.height || (s.fontSize || 26) * 1.4;
    run('delete_node', { nodeId: tmpNode.id });

    const boxW  = textW + lb.paddingH * 2;
    const boxH  = textH + lb.paddingV * 2;
    const totalH = boxH + (p.top || 0) + (p.bottom || 0);

    // 2. 래퍼 프레임 (투명, 전체 너비 × 총 높이)
    const wrapper = run('create_frame', {
      x, y, width: availableWidth, height: totalH,
      name: `label_${block.id}`,
      parentId,
      clipsContent: false,   // 68 — label 겉 상자도 글 상자(안 칩 label_box_ 는 자동 크기라 손 0)
    });
    if (!wrapper) return totalH;
    run('set_fill_color', { nodeId: wrapper.id, color: { r: 0, g: 0, b: 0, a: 0 } });

    // 래퍼에 오토레이아웃 → label_box 중앙 정렬, 텍스트 변경 시 양옆으로 균등 확장
    run('set_auto_layout', {
      nodeId: wrapper.id,
      layoutMode: 'HORIZONTAL',
      paddingLeft: p.left || 0, paddingRight: p.right || 0,
      paddingTop: p.top || 0, paddingBottom: p.bottom || 0,
      itemSpacing: 0,
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
      primaryAxisSizingMode: 'FIXED',
      counterAxisSizingMode: 'AUTO',
    });

    // 3. 배경 프레임 (래퍼 자식 — 오토레이아웃이 중앙 배치)
    const labelFrame = run('create_frame', {
      x: 0, y: 0,
      width: boxW, height: boxH,
      name: `label_box_${block.id}`,
      parentId: wrapper.id,
    });
    if (labelFrame) {
      run('set_fill_color', { nodeId: labelFrame.id, color: hex(lb.bg) });
      for (const c of cornerRadiusCalls(labelFrame.id, lb.radius, lb.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3)

      // 오토레이아웃 적용 (Shift+A) — 텍스트 수정 시 박스 자동 크기 조절
      run('set_auto_layout', {
        nodeId: labelFrame.id,
        layoutMode: 'HORIZONTAL',
        paddingLeft: lb.paddingH, paddingRight: lb.paddingH,
        paddingTop: lb.paddingV, paddingBottom: lb.paddingV,
        itemSpacing: 0,
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
        primaryAxisSizingMode: 'AUTO',
        counterAxisSizingMode: 'AUTO',
      });

      // 4. 텍스트를 배경 프레임 자식으로 생성 (오토레이아웃이 위치/크기 자동 계산)
      const textNode = run('create_text', {
        x: 0, y: 0,
        text:               block.content,
        fontSize:           s.fontSize   || 26,
        fontWeight:         s.fontWeight || 700,
        fontColor:          hex(s.color  || '#ffffff'),
        textAlignHorizontal: 'CENTER',
        textAutoResize:     'WIDTH_AND_HEIGHT',
        name: `label_text_${block.id}`,
        parentId: labelFrame.id,
      });
      if (textNode) {
        run('set_font_name', { nodeId: textNode.id, family: resolvedFont.family, style: resolvedFont.style });
        if (block.fillHidden) _hideFills(textNode.id);   // 217 F7 — 라벨 글자 칠만(배경 프레임 = 태그 배경 = 다른 칠)
      }
    }

    console.log(`      · label "${block.content}"  box:${Math.round(boxW)}×${Math.round(boxH)} → ${wrapper?.id}`);
    return totalH;
  }

  // ── TEXT ─────────────────────────────────────────────────────
  if (block.type === 'text') {
    const s   = block.style   || {};
    const p   = block.padding || { top: 0, right: 0, bottom: 0, left: 0 };
    const textWidth = availableWidth - (p.left || 0) - (p.right || 0);
    // ⑤ Figma 글리프 advance가 브라우저보다 미세하게 넓어 같은 폭이어도 일찍 wrap(회차12 thhvp4d 확정, 큰 폰트일수록 심함).
    // → wrap 판정용 폭만 fontSize 비례 소량(≈반 글자) 넓혀 경계 케이스를 goditor와 맞춤. 프레임/시각폭은 그대로, 패딩 여백 내라 오버플로 없음.
    const _wrapSlack = Math.ceil((s.fontSize || 16) * 0.14);
    // ⑤ Figma가 같은 폭에서 한글을 브라우저보다 넓게 렌더(폰트메트릭 고질) → 폭매칭만으론 명시줄이 재wrap됨.
    // 콘텐츠에 명시적 \n이 있으면(=각 줄이 의도된 줄바꿈) 재wrap을 막아야 함 → wrap폭을 최대(availableWidth−좌패딩)로 줘 명시줄이 잘리지 않게.
    // 자연wrap(명시\n 없음) 콘텐츠는 기존대로 liveWidth/패딩+slack 사용(과확장 방지).
    const _hasExplicitNL = /\n/.test(block.content || '');
    const _liveW = (block.liveWidth && block.liveWidth > textWidth) ? block.liveWidth : (textWidth + _wrapSlack);
    const textWrapW  = _hasExplicitNL
      ? (availableWidth - (p.left || 0))
      : Math.min(availableWidth - (p.left || 0), _liveW);
    const totalH = (block.height && block.height > 0)
      ? block.height
      : Math.ceil((s.fontSize || 16) * (s.lineHeight || 1.4)) + (p.top || 0) + (p.bottom || 0);

    const rawFamily = (s.fontFamily || 'Noto Sans KR').replace(/["']/g, '').split(',')[0].trim();
    const fontStyle = toFigmaFontStyle(s.fontWeight);
    const resolvedFont = loadFontSafe(rawFamily, fontStyle);

    // 1. 텍스트 블록 래퍼 프레임 생성
    const frame = run('create_frame', {
      x, y,
      width: availableWidth,
      height: totalH,
      name: block.name || `${block.variant || 'text'}_${block.id}`,
      parentId,
      clipsContent: false,   // 68 FIGMA-TEXT-BOX-CLIP-DEFAULT-01 — 꼭 맞는 글 상자가 Figma 에서 글을 늘릴 때 자르지 않게 · 늘 명시(Figma 기본값 true 에 기대지 않는다 · :792 image_ 꼴)
    });
    if (!frame) return totalH;
    run('set_fill_color', { nodeId: frame.id, color: { r: 0, g: 0, b: 0, a: 0 } });

    // 2. 텍스트를 프레임 자식으로 생성 (로컬 좌표)
    // 중앙정렬 텍스트는 박스를 가운데로 둬야 함(회차12 76 본문 36px 우측시프트 fix: \n텍스트 textWrapW가 우패딩 미반영 비대칭 → center 깨짐). 폭은 유지(rewrap 회귀 방지), x만 중앙 보정.
    const _txtX = (s.textAlign === 'center')
      ? Math.max(0, Math.round((availableWidth - textWrapW) / 2))
      : (p.left || 0);
    const node = run('create_text', {
      x: _txtX,
      y: p.top  || 0,
      text:                block.content,
      fontSize:            s.fontSize   || 16,
      fontWeight:          s.fontWeight || 400,
      fontColor:           hex(s.color  || '#111111'),
      textAlignHorizontal: toFigmaAlign(s.textAlign),
      width:               textWrapW,
      textAutoResize:      'HEIGHT',
      name: block.name || `text_${block.id}`,
      parentId: frame.id,
    });

    if (node) {
      run('set_font_name', { nodeId: node.id, family: resolvedFont.family, style: resolvedFont.style });
      if (s.letterSpacing !== undefined && s.letterSpacing !== 0) {
        run('set_letter_spacing', { nodeId: node.id, letterSpacing: s.letterSpacing, unit: 'PIXELS' });
      }
      if (s.lineHeight) {
        run('set_line_height', { nodeId: node.id, lineHeight: s.lineHeight * s.fontSize, unit: 'PIXELS' });
      }
      // ⚠️ node.height(=create_text 시점 자동높이, 기본 lineHeight 1.2)로 resize하면
      //    set_line_height가 무력화돼 행간이 좁아짐. DOM 실측 높이(totalH-패딩)로 고정해야
      //    goditor 행간(예 body 1.6)과 일치한다.
      const textBoxH = Math.max(1, totalH - (p.top || 0) - (p.bottom || 0));
      run('resize_node', { nodeId: node.id, width: textWrapW, height: textBoxH });

      // 0918r2 textgrad: 글자 그라데이션 — 텍스트 노드 fills 를 그라데이션으로(실패하면 fontColor 단색 그대로).
      //   박스 = 텍스트 노드(textWrapW × textBoxH). CSS 는 contentEl 박스 기준이라 여유폭만큼 스탑이 약간 어긋날 수 있다.
      if (s.fill && s.fill.kind === 'gradient') {
        const _paint = cssGradientToFigmaPaint(s.fill, textWrapW, textBoxH);
        if (_paint) {
          const _gr = run('set_gradient', { nodeId: node.id, ..._paint });
          if (!_gr) console.log(`      ⚠️ text gradient 실패 → 단색 폴백 ${block.id}`);
        }
      }

      if (block.fillHidden) _hideFills(node.id);   // 217 F7 — 글자 칠만(그라데이션 칠 «뒤» · 노드·선 그대로)
      // text-effect(네온 등) 글로우 — CSS text-shadow를 Figma DROP_SHADOW effect로 적용(회차12 chart 크림글로우 fix)
      const _fx = parseTextShadowToEffects(s.textShadow);
      if (_fx.length) run('set_effects', { nodeId: node.id, effects: _fx });
    }

    const preview = block.content.slice(0, 24) + (block.content.length > 24 ? '…' : '');
    console.log(`      · text[${block.variant}] ${s.fontSize}px "${preview}"  DOM높이:${totalH}px → ${frame.id}`);
    return totalH;
  }

  // ── CIRCLE (icon-circle-block) ────────────────────────────────
  if (block.type === 'circle') {
    const size    = block.size || 240;
    const circleX = x + Math.round((availableWidth - size) / 2);
    // 빈 원: .icb-circle 체커보드(goditor 숨김=투명)라 회색 칠 금지 → 투명. 사용자가 색 지정한 원만 그 색.
    const hasBg   = block.bgColor && block.bgColor !== 'transparent';

    // hex → figma RGB
    const hexToRgb = (h) => hex(h);   // 아이콘원 보임 색은 내보내기가 계산 style 로 읽어 «rgb(…)» 로 온다(9c5baa666 · 2026-06) — HEX 만 읽던 로컬 파서는 r:null → Figma 흰 원(미카사 F7 실기 261125) · 공용 hex() 가 rgb()/rgba()/#hex 다 받는다
    const TRANSPARENT = { r: 1, g: 1, b: 1, a: 0 };

    const node = run('create_frame', { x: circleX, y, width: size, height: size, name: `circle_${block.id}`, parentId });
    if (node) {
      run('set_corner_radius', { nodeId: node.id, radius: size / 2 });
      if (block.src) {
        const sourceType  = block.src.startsWith('data:') ? 'base64' : 'url';
        const imageSource = block.src.startsWith('data:') ? block.src.split(',')[1] : block.src;
        const fillResult  = run('set_image_fill', { nodeId: node.id, imageSource, sourceType, scaleMode: 'FILL' }, { timeout: 30000 });
        if (!fillResult) run('set_fill_color', { nodeId: node.id, color: hasBg ? hexToRgb(block.bgColor) : TRANSPARENT });
        console.log(`      · circle ${size}×${size} → ${node.id}${fillResult ? ' ✓ 이미지' : (hasBg ? ' (배경색)' : ' (빈 원 투명)')}`);
      } else if (hasBg) {
        run('set_fill_color', { nodeId: node.id, color: hexToRgb(block.bgColor) });
        if (block.fillHidden) _hideFills(node.id);   // F7
        console.log(`      · circle ${size}×${size} → ${node.id} (배경색: ${block.bgColor})`);
      } else {
        run('set_fill_color', { nodeId: node.id, color: TRANSPARENT });
        const _ck = run('create_node_from_svg', { svg: checkerSvg(size, size, true), parentId: node.id, x: 0, y: 0 }, { timeout: 12000 });
        if (_ck) run('resize_node', { nodeId: _ck.id, width: size, height: size });
        console.log(`      · circle ${size}×${size} → ${node.id} (빈 원 체커)`);
      }
    }
    return size;
  }

  // ── TABLE (table-block) ────────────────────────────────────────
  if (block.type === 'table') {
    const rows      = block.rows || [];
    const tblW      = block.tableW > 0 ? Math.min(block.tableW, availableWidth) : availableWidth;   // 0.9.14 ⓑ — 표 폭(T2) · 없으면 옛 그대로
    const gx = block.colGap > 0 ? block.colGap : 0, gy = block.rowGap > 0 ? block.rowGap : 0;   // 0.9.14 ⓑ — 열/행 간격(border-spacing) · 0 = 옛 선 그대로
    const tblH      = block.height || (rows.length * 60) || 200;
    const fontSize  = block.fontSize || 28;
    const lineColor = block.lineColor || '#cccccc';
    const headerBg  = block.headerBg  || '#f0f0f0';
    const textColor = block.textColor || '#222222';

    // 데이터 없으면 기존 플레이스홀더로 폴백
    if (!rows.length) {
      const node = run('create_frame', { x, y, width: tblW, height: tblH, name: `table_${block.id}`, parentId });
      if (node) run('set_fill_color', { nodeId: node.id, color: { r: 0.95, g: 0.95, b: 0.95, a: 1 } });
      return tblH;
    }

    const wrap = run('create_frame', { x, y, width: tblW, height: tblH, name: `table_${block.id}`, parentId });
    if (!wrap) return tblH;
    run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    if (block.outer) { const ow = Math.max(1, Number(block.outer.width) || 1); applyBorder(wrap.id, { width: ow, color: block.lineColor || '#cccccc', sides: { top: block.outer.y ? ow : 0, bottom: block.outer.y ? ow : 0, left: block.outer.x ? ow : 0, right: block.outer.x ? ow : 0 } }); }   // 표준 Stroke 4-3 — 표 바깥 변(edge-select)

    const font  = loadFontSafe(block.fontFamily || 'Pretendard', 'Regular');
    const fontB = loadFontSafe(block.fontFamily || 'Pretendard', 'Bold');
    const rowH  = Math.floor((tblH - gy * (rows.length - 1)) / rows.length);
    /* ⑶ 합친 칸 B(현빈 17:36) — 내보내기가 싣는 colSpan/rowSpan(헤더 합침도 th colspan → 같은 키)으로 «덮는 자리 표» cov[r][c] = 그 자리를 그리는 닻 칸.
       합친 칸 = 한 칸(폭 = 걸친 열 + 간격 · 높이 = 걸친 행) · 같은 닻 사이 선 0 · 글은 합친 칸 가운데. ⛔합침 없으면 cov = null = 옛 길 바이트 그대로 */
    const cov = rows.some((r) => (r.cells || []).some((c) => c.colSpan > 1 || c.rowSpan > 1)) ? rows.map(() => []) : null;
    if (cov) rows.forEach((r, ri) => (r.cells || []).forEach((c, ci) => {
      if (c._spanned) return;
      for (let a = 0; a < (c.rowSpan || 1); a++) for (let b = 0; b < (c.colSpan || 1); b++) if (cov[ri + a]) cov[ri + a][ci + b] = c;
    }));
    const rowBot = (r) => (r >= rows.length - 1 ? tblH : r * (rowH + gy) + rowH);

    rows.forEach((row, ri) => {
      const ry       = ri * (rowH + gy);
      const thisRowH = (ri === rows.length - 1) ? (tblH - ry) : rowH;
      const isHeader = block.showHeader && row.header;

      const rowFrame = run('create_frame', { x: 0, y: ry, width: tblW, height: thisRowH, name: `trow_${ri}`, parentId: wrap.id });
      if (!rowFrame) return;
      run('set_fill_color', { nodeId: rowFrame.id, color: isHeader ? hex(headerBg) : { r: 1, g: 1, b: 1, a: 0 } });

      const cells = row.cells || [];
      const cw = cells.length ? Math.floor((tblW - gx * (cells.length - 1)) / cells.length) : tblW;

      // 하단 수평선 — 합친 칸이 이 경계를 건너는 열은 비운다(나머지 열 토막만 · 다 그리면 옛 한 줄)
      if (block.showHLines && ri < rows.length - 1 && !gx && !gy) {
        const segs = [];
        if (cov) {
          let s = -1;
          for (let c = 0; c <= cells.length; c++) {
            const draw = c < cells.length && !(cov[ri][c] && cov[ri][c] === cov[ri + 1]?.[c]);
            if (draw && s < 0) s = c;
            if (!draw && s >= 0) { segs.push([s * cw, c === cells.length ? tblW : c * cw]); s = -1; }
          }
        } else segs.push([0, tblW]);
        segs.forEach(([x0, x1]) => {
          const line = run('create_frame', { x: x0, y: thisRowH - 1, width: x1 - x0, height: 1, name: `hline_${ri}`, parentId: rowFrame.id });
          if (line) run('set_fill_color', { nodeId: line.id, color: hex(lineColor) });
        });
      }

      cells.forEach((cell, ci) => {
        const cx = ci * (cw + gx);
        const cs = cov ? Math.max(1, cell.colSpan || 1) : 1, rs = cov ? Math.max(1, cell.rowSpan || 1) : 1;
        const w = cs > 1 ? cs * cw + (cs - 1) * gx : cw;                       // 합친 칸 폭 = 걸친 열 + 사이 간격
        const h = rs > 1 ? rowBot(ri + rs - 1) - ry : thisRowH;                // 합친 칸 높이 = 걸친 행
        const par = rs > 1 ? wrap.id : rowFrame.id, oy = rs > 1 ? ry : 0;     // 여러 행 = 표 틀에 바로(행 틀은 제 높이로 자른다)
        if (gx || gy) {   // 간격 = 칸마다 제 테두리(border-collapse: separate) — 선 대신 칸 상자
          if (!(cov && cell._spanned)) {   // 가려진 자리 = 상자 0(닻 칸 상자 하나가 덮는다)
            const box = run('create_frame', { x: cx, y: oy, width: w, height: h, name: `tcellbox_${ri}_${ci}`, parentId: par });
            if (box) { run('set_fill_color', { nodeId: box.id, color: { r: 1, g: 1, b: 1, a: 0 } }); applyBorder(box.id, { width: 1, color: lineColor }); }
          }
        } else if (block.showVLines && ci > 0 && !(cov && cov[ri][ci] && cov[ri][ci] === cov[ri][ci - 1])) {   // 같은 합친 칸 안 = 세로선 0
          const vline = run('create_frame', { x: cx, y: 0, width: 1, height: thisRowH, name: `vline_${ri}_${ci}`, parentId: rowFrame.id });
          if (vline) run('set_fill_color', { nodeId: vline.id, color: hex(lineColor) });
        }
        // 0.9.14 ⓑ — 칸 그림(S6): 칸 맨 위 그림 틀 · 글은 그 아래 · 확대/자리 = CROP 변환
        //   shortcut: 그림 실비율 모름 → 칸 비율과 같다고 보고 창(1/s)·자리((1−1/s)·p)만 옮긴다 · 실비율이 필요해지면 내보내기에 naturalW/H 를 싣는다
        let areaTop = 0;
        const ci0 = cell.img;
        if (ci0 && typeof ci0.src === 'string' && !ci0.src.startsWith('data:')) console.warn(`[table] 칸 그림 ${ri}:${ci} 빠짐 — data: 아님(goya-asset 인라인 실패?) ${ci0.src.slice(0, 40)}`);   // 표 리뷰 1차 ⑥ — 조용히 빠지지 않게
        if (ci0 && typeof ci0.src === 'string' && ci0.src.startsWith('data:')) {
          const ih = Math.min(h, ci0.h > 0 ? ci0.h : w);
          const imf = run('create_frame', { x: cx, y: oy, width: w, height: ih, name: `tcellimg_${ri}_${ci}`, parentId: par });
          if (imf) {
            if (ci0.round) run('set_corner_radius', { nodeId: imf.id, radius: Math.round(Math.min(w, ih) / 2) });
            run('set_image_fill', { nodeId: imf.id, imageSource: ci0.src.split(',')[1], sourceType: 'base64', scaleMode: 'FILL' }, { timeout: 25000 });
            const s = (ci0.size || 100) / 100, px = (ci0.pos?.[0] ?? 50) / 100, py = (ci0.pos?.[1] ?? 50) / 100;
            if (s > 1 || px !== 0.5 || py !== 0.5) run('apply_image_transform', { nodeId: imf.id, scaleMode: 'CROP', scale: 1 / s, translateX: (1 - 1 / s) * px, translateY: (1 - 1 / s) * py });
          }
          areaTop = ih;
        }
        if (cell.text) {
          // 셀별 live computed 색/weight/fontSize 우선(회차12 table fix: 값 파랑·800·강조56 반영), 없으면 테이블 레벨 폴백
          const cellFs     = cell.fontSize || fontSize;
          const cellWeight = cell.weight || (isHeader ? 700 : 400);
          const cellColor  = cell.color || textColor;
          const cellFont   = loadFontSafe(block.fontFamily || 'Pretendard', toFigmaFontStyle(cellWeight));
          const tn = run('create_text', {
            x: cx + 8, y: (() => {   // 0.9.14 ⓑ — 세로 정렬(cellVAlign · 없으면 옛 가운데) · 그림 있는 칸은 그림 아래 남은 자리에서
              const aH = h - areaTop, tH = cellFs * 1.3, va = block.cellVAlign;
              return oy + areaTop + (va === 'top' ? 8 : va === 'bottom' ? Math.max(0, Math.round(aH - tH - 8)) : Math.max(0, Math.round((aH - tH) / 2)));
            })(),
            width: w - 16, text: cell.text,
            fontSize: cellFs, fontWeight: cellWeight,
            fontColor: hex(cellColor),
            textAlignHorizontal: toFigmaAlign(cell.align || 'center'),
            textAutoResize: 'HEIGHT', name: `tcell_${ri}_${ci}`, parentId: par,
          });
          if (tn) run('set_font_name', { nodeId: tn.id, family: cellFont.family, style: cellFont.style });
        }
      });
    });
    console.log(`      · table ${block.colCount}열×${rows.length}행 → ${wrap.id}`);
    return tblH;
  }

  // ── CHAT (chat-block) ──────────────────────────────────────────
  if (block.type === 'chat') {
    const msgs     = block.messages || [];
    const fontSize = block.fontSize || 32;
    const radius   = block.radius   || 16;
    const gap      = (block.gap != null) ? block.gap : 46;  // builder가 실측 버블간 간격 emit (없으면 46)
    // goditor .chb-bubble 실측: 패딩 40(전방향)·lineHeight ×1.5 (회차12 p6bwvy9 — 기존 14/10·×1.4는 버블 압축돼 수직오프셋 유발).
    const padH = 40, padV = 40;
    const lineH = Math.round(fontSize * 1.5);
    const sidePad = 47;                            // goditor .chat-block padding 실측
    const rowW = availableWidth - sidePad * 2;     // 실제 메시지 행 너비(~766)
    const maxBubbleW = Math.round(rowW * 0.70);    // .chb-wrap maxWidth:70%
    const innerMaxW  = maxBubbleW - padH * 2;
    const charW = fontSize * 0.92;

    const wrap = run('create_frame', { x, y, width: availableWidth, height: block.height || 10, name: `chat_${block.id}`, parentId });
    if (!wrap) return block.height || 0;
    run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });

    const font = loadFontSafe(block.fontFamily || 'Pretendard', 'Regular');
    let cy = block.topPad || 0;  // goditor chat-block 상단 패딩 실측 반영
    msgs.forEach((m, mi) => {
      const isLeft = m.align !== 'right';
      const bg    = isLeft ? (block.bgLeft || '#e5e5ea')   : (block.bgRight || '#1888fe');
      const color = isLeft ? (block.colorLeft || '#111111') : (block.colorRight || '#ffffff');
      const textLines = String(m.text || '').split('\n');
      let lineCount = 0, longest = 0;
      textLines.forEach(ln => {
        const w = ln.length * charW;
        longest = Math.max(longest, Math.min(w, innerMaxW));
        lineCount += Math.max(1, Math.ceil(w / innerMaxW));
      });
      const bubbleW = (m.w && m.w > 0) ? m.w : Math.min(maxBubbleW, Math.round(longest) + padH * 2);
      const bubbleH = (m.h && m.h > 0) ? m.h : (lineCount * lineH + padV * 2);
      const bx = isLeft ? sidePad : (availableWidth - sidePad - bubbleW);
      const bubble = run('create_frame', { x: bx, y: cy, width: bubbleW, height: bubbleH, name: `bubble_${mi}`, parentId: wrap.id });
      if (bubble) {
        run('set_fill_color', { nodeId: bubble.id, color: hex(bg) });
        for (const c of cornerRadiusCalls(bubble.id, radius, block.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3) — 앱과 같이 말풍선마다 같은 네 값
        const tn = run('create_text', {
          x: padH, y: padV, width: bubbleW - padH * 2,
          text: m.text || '', fontSize, fontWeight: 400, fontColor: hex(color),
          textAlignHorizontal: 'LEFT', textAutoResize: 'HEIGHT',
          name: `bubbletext_${mi}`, parentId: bubble.id,
        });
        if (tn) run('set_font_name', { nodeId: tn.id, family: font.family, style: font.style });
      }
      cy += bubbleH + gap;
    });
    console.log(`      · chat ${msgs.length}말풍선 → ${wrap.id}`);
    return block.height || cy;
  }

  // ── IMAGE ─────────────────────────────────────────────────────
  if (block.type === 'image') {
    const s      = block.style || {};
    const imgH   = block.height || 400;
    const padX   = block.padX  || 0;
    const effectiveW = availableWidth - padX * 2;
    const sizePct = block.sizePct || 100;
    const imgW   = Math.round(effectiveW * sizePct / 100);
    const imgX   = x + padX + Math.round((effectiveW - imgW) / 2);

    const node = run('create_frame', {
      x: imgX, y,
      width:  imgW,
      height: imgH,
      name: block.name || `image_${block.id}`,
      parentId,
      clipsContent: block.clip !== false,   // ★FIGMA-ASSET-CLIP-OFF-AND-CROP-MISMATCH-01 — «내용 자르기» 끔 = false · 늘 명시(Figma 기본값 true 에 기대지 않는다)
    });
    if (node) applyBorder(node.id, block.border);   // 표준 Stroke 4-3 — 에셋 테두리
    _setFx(node?.id, block);   // FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 — 그림 그림자 = image_ 프레임(투명 PNG 윤곽 폴백 = 새 줄)
    /* F8 ①(시트 81행 · 지디 261125) — 에셋 배경색 = 프레임 자기 칠(빈 칸·투명 PNG 사이로 보이는 그 색 · D33) · 숨김 = 이 칠만 눈 끔
       bg 없으면(키 없음·transparent) 이 갈래 0 = 옛 명령 그대로 */
    const _abg = node && !block.redact && (block.bg || '').trim();
    const _paintAssetBg = () => {
      if (block.bgGradient) { run('set_fill_color', { nodeId: node.id, color: { r: 1, g: 1, b: 1, a: 0 } }); const _gp = cssGradientToFigmaPaint(block.bgGradient, imgW, imgH); if (_gp) run('set_gradient', { nodeId: node.id, ..._gp }); }
      else run('set_fill_color', { nodeId: node.id, color: hex(_abg) });
      if (block.fillHidden) _hideFills(node.id);
    };
    if (node) {
      if (block.redact) {
        // ★블러(Redact, 1012t1 C1) — 에디터가 원본 src 를 안 싣는다. 불투명 덮개 색으로만 칠한다(도형 가림막과 같은 원칙).
        run('set_fill_color', { nodeId: node.id, color: hex(block.redact.cover) });
        console.log(`      · image ${availableWidth}×${imgH} → ${node.id} (블러 가림 — 덮개색)`);
      } else if (block.src) {
        // 실제 이미지 데이터가 있으면 fill로 적용
        let sourceType, imageSource;
        if (block.src.startsWith('data:')) {
          // data:image/xxx;base64,XXXX → base64 부분만 추출
          sourceType   = 'base64';
          imageSource  = block.src.split(',')[1];
        } else {
          sourceType   = 'url';
          imageSource  = block.src;
        }
        /* ★FIGMA-ASSET-CLIP-OFF-AND-CROP-MISMATCH-01 — 크롭(보내는 쪽 crop = 블럭 상자에 대한 그림 상자 비)이 있으면 그림을 «자식 프레임»에 칠한다.
           프레임 자기 칠은 clipsContent 와 상관없이 늘 제 상자로 잘리므로, 자르기 끔이 보이려면 그림이 자식이어야 한다. 상자 비가 원본 비라 FILL 이 더 자르지 않는다. */
        const _cr = block.crop;
        let _fillId = node.id;
        if (_cr && ['x', 'y', 'w', 'h'].every((k) => Number.isFinite(_cr[k])) && _cr.w > 0 && _cr.h > 0) {
          if (_abg) _paintAssetBg(); else run('set_fill_color', { nodeId: node.id, color: { r: 1, g: 1, b: 1, a: 0 } });   // F8 ① 크롭 자식이 이미 있으면 부모 칠 = 배경(자식 하나 더 안 만듦)
          const _cf = run('create_frame', { x: Math.round(_cr.x * imgW), y: Math.round(_cr.y * imgH), width: Math.max(1, Math.round(_cr.w * imgW)), height: Math.max(1, Math.round(_cr.h * imgH)),
            name: `imgcrop_${block.id}`, parentId: node.id, clipsContent: true });
          if (_cf) _fillId = _cf.id;
        } else if (_abg) {
          /* F8 ① — set_image_fill 은 칠을 갈아 끼워 한 노드에 배경·그림 둘을 못 둔다 → 그림 = 자식 프레임(크롭 갈래와 같은 꼴 · 지디 OK)
             자식도 같은 둥글기 = «내용 자르기 끔»(clipsContent false)이어도 부모 모양 밖으로 그림 모서리가 안 나간다 */
          _paintAssetBg();
          const _if = run('create_frame', { x: 0, y: 0, width: imgW, height: imgH, name: `imgfill_${block.id}`, parentId: node.id, clipsContent: true });
          if (_if) { _fillId = _if.id; if ((s.borderRadius || 0) > 0) run('set_corner_radius', { nodeId: _if.id, radius: s.borderRadius }); }
        }
        const fillResult = run('set_image_fill', {
          nodeId: _fillId,
          imageSource,
          sourceType,
          scaleMode: 'FILL',
        }, { timeout: 30000 });
        if (!fillResult) {
          // 이미지 업로드 실패 시 회색 fallback
          run('set_fill_color', { nodeId: node.id, color: { r: 0.84, g: 0.84, b: 0.84, a: 1 } });
          console.log(`      · image ${availableWidth}×${imgH} → ${node.id} ⚠️ 이미지 업로드 실패, 회색 플레이스홀더`);
        } else {
          console.log(`      · image ${availableWidth}×${imgH} → ${node.id} ✓ 이미지 적용`);
          /* r2 ① — 같은 노드(크롭·배경 없음)에 그림자(위 _setFx)가 있으면 흐림과 한 번에(set_effects = 통째 바꿈) · 그 밖 = 옛 줄 그대로(img-decor-blur U3 꼴) */
          if (block.decorBlur > 0 && _fillId === node.id && Array.isArray(block.effects) && block.effects.length) run('set_effects', { nodeId: _fillId, effects: [...block.effects.slice(0, 7), { type: 'LAYER_BLUR', radius: block.decorBlur }] });
          else if (block.decorBlur > 0) run('set_effects', { nodeId: _fillId, effects: [{ type: 'LAYER_BLUR', radius: block.decorBlur }] });   // IMG-FX-BLUR-01 꾸밈 «흐림» — 원본 그림 + 레이어 블러
        }
      } else {
        // 빈 슬롯 = goditor 체커보드 placeholder를 Figma에도 체커로(회차12 현빈 B결정)
        if (_abg) {   // F8 ① 빈 칸 + 배경색 = 캔버스는 체커 없이 그 색(D33 b) · 숨겨도 체커 없음(css .asset-block[data-fill-hidden] background-image none)
          _paintAssetBg();
          console.log(`      · image ${availableWidth}×${imgH} → ${node.id} (빈 슬롯 배경색)`);
        } else {
        run('set_fill_color', { nodeId: node.id, color: { r: 1, g: 1, b: 1, a: 0 } });
        const _ck = run('create_node_from_svg', { svg: checkerSvg(availableWidth, imgH, false), parentId: node.id, x: 0, y: 0 }, { timeout: 12000 });
        if (_ck) run('resize_node', { nodeId: _ck.id, width: Math.round(availableWidth), height: Math.round(imgH) });
        console.log(`      · image ${availableWidth}×${imgH} → ${node.id} (빈 슬롯 체커)`);
        }
      }
      for (const c of cornerRadiusCalls(node.id, s.borderRadius, s.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3)

      // ── 오버레이 렌더링 ──
      if (block.overlayOn && node) {
        const opacity = typeof block.overlayBg === 'number' ? block.overlayBg : 0.35;
        const ovRect = run('create_frame', {
          x: imgX, y,
          width: imgW, height: imgH,
          name: `overlay_bg_${block.id}`,
          parentId,
        });
        if (ovRect) {
          run('set_fill_color', { nodeId: ovRect.id, color: { r: 0, g: 0, b: 0, a: opacity } });
        }

        if (block.overlayText) {
          const textColor = hex(block.overlayColor || '#ffffff');   // 오버레이 글 색 = ovEl.style.color(브라우저가 «rgb(…)» 로 돌려줌) — 같은 공용 파서
          run('create_text', {
            x: imgX + 24, y: y + Math.round(imgH / 2) - 24,
            width: imgW - 48,
            text: block.overlayText,
            fontSize: 32,
            fontColor: textColor,
            name: `overlay_text_${block.id}`,
            parentId,
          });
        }
        console.log(`      · overlay → opacity:${opacity}, text:"${block.overlayText?.slice(0,20) || ''}"`);
      }
    }
    return imgH;
  }

  // ── CARD-GRID ─────────────────────────────────────────────────────
  /* 86행 FIGMA-CANVAS-LAYERS-CONTENT-NOT-EXPORTED-01(+81행 ② 칸마다 배경) — 캔버스 레이어 모드 = 칸 그리드 × 칸마다 되풀이되는 레이어(도형·글·그림)
     앱과 같은 셈: 블럭 폭 안 .cvb-inner(왼쪽 grid.padX) 를 scale 로 줄여 칸 (cellW+gap)·(cellH+gap) 간격 · 칸 = 배경·둥글기·내용 자르기 · 숨김 = 칸 칠만 눈 끔 */
  if (block.type === 'canvas-layers') {
    const g = block.grid || {}, sc = block.scale > 0 ? block.scale : 1;
    const cols = g.cols || 1, rows = g.rows || 1, gap = Number.isFinite(g.gap) ? g.gap : 12, cw = g.cellW || 360, ch = g.cellH || 400, ip = g.padX || 0;
    const totalW = cols * cw + (cols - 1) * gap, totalH = rows * ch + (rows - 1) * gap;
    const bw = block.width > 0 ? Math.min(block.width, availableWidth) : Math.round(totalW * sc + 2 * ip);
    const bh = block.height > 0 ? block.height : Math.round(totalH * sc);
    const outer = run('create_frame', { x: x + Math.max(0, Math.round((availableWidth - bw) / 2)), y, width: Math.max(1, bw), height: Math.max(1, bh), name: `canvas_${block.id}`, parentId });
    if (!outer) return bh;
    run('set_fill_color', { nodeId: outer.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    const S = (v) => Math.round((v || 0) * sc * 100) / 100;
    const font400 = loadFontSafe('Pretendard', 'Regular');
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cell = run('create_frame', { x: Math.round(ip + S(c * (cw + gap))), y: Math.round(S(r * (ch + gap))), width: Math.max(1, S(cw)), height: Math.max(1, S(ch)), name: `cell_${r}_${c}`, parentId: outer.id, clipsContent: true });
      if (!cell) continue;
      if (g.bgGradient) { run('set_fill_color', { nodeId: cell.id, color: { r: 1, g: 1, b: 1, a: 0 } }); const gp = cssGradientToFigmaPaint(g.bgGradient, S(cw), S(ch)); if (gp) run('set_gradient', { nodeId: cell.id, ...gp }); }
      else run('set_fill_color', { nodeId: cell.id, color: g.bg ? hex(g.bg) : { r: 1, g: 1, b: 1, a: 0 } });
      if (g.bg && g.bgHidden) _hideFills(cell.id);
      if (g.radius) run('set_corner_radius', { nodeId: cell.id, radius: S(g.radius) });
      (block.layers || []).forEach((L, i) => {
        const lx = S(L.x), ly = S(L.y), lw = Math.max(1, S(L.w || 0)), lh = Math.max(1, S(L.h || 0)), nm = `layer_${i}_${L.type}`;
        if (L.type === 'shape' || L.type === 'image') {
          const n = run('create_frame', { x: lx, y: ly, width: lw, height: lh, name: nm, parentId: cell.id, clipsContent: true });
          if (!n) return;
          if (L.type === 'shape') run('set_fill_color', { nodeId: n.id, color: hex(L.color || '#cccccc') });
          else if (typeof L.src === 'string' && L.src.startsWith('data:')) { run('set_fill_color', { nodeId: n.id, color: { r: 1, g: 1, b: 1, a: 0 } }); run('set_image_fill', { nodeId: n.id, imageSource: L.src.split(',')[1], sourceType: 'base64', scaleMode: 'FILL' }, { timeout: 25000 }); }
          else run('set_fill_color', { nodeId: n.id, color: { r: 0.84, g: 0.84, b: 0.84, a: 1 } });   // 그림 없음/못 읽음 = 회색 자리(앱 빈 칸 체커 대신)
          if (L.radius) run('set_corner_radius', { nodeId: n.id, radius: S(L.radius) });
        } else if (L.type === 'text') {
          const fw = parseInt(L.fontWeight) || (L.fontWeight === 'bold' ? 700 : 400), f = fw === 400 ? font400 : loadFontSafe('Pretendard', toFigmaFontStyle(fw));
          const al = L.align === 'center' ? 'CENTER' : L.align === 'right' ? 'RIGHT' : 'LEFT';
          const tn = run('create_text', { x: lx, y: ly, ...(L.w ? { width: lw } : {}), text: String(L.content || ''), fontSize: Math.max(1, Math.round((L.fontSize || 16) * sc)), fontWeight: fw, fontColor: hex(L.color || '#000000'), textAlignHorizontal: al, textAutoResize: L.w ? 'HEIGHT' : 'WIDTH_AND_HEIGHT', name: nm, parentId: cell.id });
          if (tn) run('set_font_name', { nodeId: tn.id, family: f.family, style: f.style });
        }
      });
    }
    console.log(`      · canvas-layers ${cols}×${rows} · 레이어 ${(block.layers || []).length} · scale ${sc}`);
    return bh;
  }

  if (block.type === 'card-grid') {
    const { cards = [], gridCols = 2, cardGap = 10, canvasH = 400,
            radius = 16, textBg = '#cccccc', titleSize = 32, descSize = 20,
            textAlign = 'center', imgRatio = 75, cardMode = 'simple',
            labelPos = 'below', overlayHeight = 180, gradientBg = '' } = block;
    const isOverlay = labelPos === 'overlay-bottom';

    const padX      = block.padX || 0;
    const effectiveW = availableWidth - padX * 2;
    const totalGap  = cardGap * (gridCols - 1);
    const cardW     = Math.floor((effectiveW - totalGap) / gridCols);
    const cardH     = block.height || canvasH;
    const imgH      = (cardMode !== 'text-only' && imgRatio > 0) ? Math.round(cardH * imgRatio / 100) : 0;
    const labelH    = cardH - imgH;

    // 래퍼 프레임 (투명)
    const wrapper = run('create_frame', { x: x + padX, y, width: effectiveW, height: cardH, name: `card-grid_${block.id}`, parentId });
    if (!wrapper) return cardH;
    run('set_fill_color', { nodeId: wrapper.id, color: { r: 1, g: 1, b: 1, a: 0 } });

    const gridRows = Math.ceil(cards.length / gridCols);
    const rowH = Math.floor(cardH / gridRows);

    cards.forEach((card, i) => {
      // 빈 placeholder 카드(기본 "카드 제목"·desc/img/icon/셀색 전무)는 goditor가 숨김 → skip(Figma에 placeholder 텍스트 안 띄움)
      const _isPlaceholder = (!card.title || card.title === '카드 제목')
        && !card.desc && !card.imgSrc && !(card.icon && card.icon.svg) && !card.cellBg;
      if (_isPlaceholder) return;
      const col  = i % gridCols;
      const row  = Math.floor(i / gridCols);
      const cardX = col * (cardW + cardGap);
      const cardY = row * rowH;
      const thisH = (row === gridRows - 1) ? cardH - cardY : rowH;
      const thisImgH   = isOverlay ? thisH : Math.round(thisH * imgRatio / 100);
      const thisLabelH = isOverlay ? thisH : thisH - thisImgH;

      // 카드 outer 프레임 (투명 배경, 전체 radius)
      const cardFrame = run('create_frame', { x: cardX, y: cardY, width: cardW, height: thisH, name: `card_${i}`, parentId: wrapper.id });
      if (!cardFrame) return;
      run('set_fill_color', { nodeId: cardFrame.id, color: { r: 1, g: 1, b: 1, a: 0 } });
      for (const c of cornerRadiusCalls(cardFrame.id, radius, block.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3)

      // 상단 영역: 이미지(있으면) / 아이콘(SVG) / 둘 다 없으면 생략
      const isIconCard = !card.imgSrc && card.icon && card.icon.svg;
      if (thisImgH > 0) {
        if (card.imgSrc) {
          const imgFrame = run('create_frame', { x: 0, y: 0, width: cardW, height: thisImgH, name: `card_img_${i}`, parentId: cardFrame.id });
          if (imgFrame) {
            run('set_fill_color', { nodeId: imgFrame.id, color: { r: 0.84, g: 0.84, b: 0.84, a: 1 } });
            const st = card.imgSrc.startsWith('data:') ? 'base64' : 'url';
            const src = card.imgSrc.startsWith('data:') ? card.imgSrc.split(',')[1] : card.imgSrc;
            run('set_image_fill', { nodeId: imgFrame.id, imageSource: src, sourceType: st, scaleMode: 'FILL' }, { timeout: 15000 });
          }
        } else if (isIconCard) {
          // goditor 아이콘 카드: 투명 배경 + 중앙 아이콘. SVG의 currentColor를 iconColor로 치환해 색 반영.
          // iconMode=true면 블록 iconColor가 카드별 색을 덮음(goditor 동작) → 블록 우선.
          const iconColor = (block.iconColor && block.iconColor !== 'transparent') ? block.iconColor
                          : (card.iconColor && card.iconColor !== 'transparent') ? card.iconColor : '#222222';
          const svg = String(card.icon.svg).replace(/currentColor/g, iconColor);
          const iconSize = Math.max(24, Math.round(Math.min(cardW, thisImgH) * 0.42));
          const ix = Math.round((cardW - iconSize) / 2);
          const iy = Math.round((thisImgH - iconSize) / 2);
          const iconNode = run('create_node_from_svg', { svg, parentId: cardFrame.id, x: ix, y: iy }, { timeout: 12000 });
          if (iconNode) run('resize_node', { nodeId: iconNode.id, width: iconSize, height: iconSize });
        }
      }

      // 라벨(텍스트) 영역 — overlay-bottom 모드면 하단 그라데이션 + 전체높이 투명 라벨,
      // 아니면(simple) 아이콘카드는 투명, 아니면 cellBg||textBg
      let labelFrame;
      if (isOverlay) {
        const ovH = Math.round(thisH * overlayHeight / canvasH);
        const gradFrame = run('create_frame', { x: 0, y: thisH - ovH, width: cardW, height: ovH, name: `card_overlay_${i}`, parentId: cardFrame.id });
        if (gradFrame) {
          // 진짜 세로 linear-gradient(transparent→rgba(0,0,0,0.85)) 적용. 플러그인 set_gradient 지원.
          const gradRes = run('set_gradient', {
            nodeId: gradFrame.id,
            type: 'GRADIENT_LINEAR',
            stops: [
              { position: 0, color: { r: 0, g: 0, b: 0, a: 0 } },
              { position: 1, color: { r: 0, g: 0, b: 0, a: 0.85 } },
            ],
            // 세로(위→아래) 방향: y축을 따라 0→1
            gradientTransform: [[0, 1, 0], [-1, 0, 1]],
          });
          // 그라데이션 실패 시 반투명 검정 단색 폴백
          if (!gradRes) run('set_fill_color', { nodeId: gradFrame.id, color: { r: 0, g: 0, b: 0, a: 0.5 } });
        }
        labelFrame = run('create_frame', { x: 0, y: 0, width: cardW, height: thisH, name: `card_label_${i}`, parentId: cardFrame.id });
        if (labelFrame) run('set_fill_color', { nodeId: labelFrame.id, color: { r: 1, g: 1, b: 1, a: 0 } });
      } else {
        const labelBg = card.cellBg || (isIconCard ? '' : textBg);
        labelFrame = run('create_frame', { x: 0, y: thisImgH, width: cardW, height: thisLabelH, name: `card_label_${i}`, parentId: cardFrame.id });
        if (labelFrame) {
          if (labelBg) { run('set_fill_color', { nodeId: labelFrame.id, color: hex(labelBg) }); if (block.fillHidden && !card.cellBg) _hideFills(labelFrame.id); }   // F7 — 칸별 cellBg 는 숨김 Fill 이 아니다(캔버스도 그대로)
          else run('set_fill_color', { nodeId: labelFrame.id, color: { r: 1, g: 1, b: 1, a: 0 } });
        }
      }
      if (!labelFrame) return;

      // 텍스트 색: 라벨 배경 명도 기준(어두우면 흰색, 밝으면 goditor 기본 #222/#888)
      // overlay-bottom 모드는 하단이 검정 그라데이션 → 무조건 어두운 배경으로 취급(흰 텍스트)
      const _lum = (() => { const b = isOverlay ? '#000000' : (card.cellBg || (isIconCard ? '' : textBg)); if (!b || !/^#/.test(b)) return 1;
        const h = b.replace('#',''); const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),bl=parseInt(h.slice(4,6),16);
        return (0.299*r + 0.587*g + 0.114*bl) / 255; })();
      const titleColor = block.titleColor || (_lum < 0.5 ? '#ffffff' : '#222222');
      const descColor  = block.descColor  || (_lum < 0.5 ? '#dddddd' : '#888888');

      // 텍스트 세로 중앙 정렬 (padding 10px 상하, 14px 좌우)
      const padH = 14;
      const padV = 10;
      const textW = cardW - padH * 2;
      const hasDesc = !!card.desc;
      // 제목 줄바꿈 추정(한글 ≈ 1em/글자) → desc가 제목 2번째 줄과 겹치지 않게 스택.
      const titleLines = card.title ? Math.max(1, Math.ceil((card.title.length * titleSize * 0.95) / Math.max(1, textW))) : 0;
      const titleBlockH = titleLines * Math.round(titleSize * 1.45);
      const totalTextH = titleBlockH + (hasDesc ? 4 + descSize * 1.45 : 0);
      const textStartY = isOverlay
        ? Math.round(thisH * (canvasH - overlayHeight + 10) / canvasH)
        : Math.max(padV, Math.round((thisLabelH - totalTextH) / 2));

      if (card.title) {
        const titleFont = loadFontSafe('Noto Sans KR', 'Bold');
        const titleNode = run('create_text', {
          x: padH, y: textStartY,
          width: textW,
          text: card.title,
          fontSize: titleSize,
          fontWeight: 600,
          fontColor: hex(titleColor),
          textAlignHorizontal: toFigmaAlign(textAlign),
          textAutoResize: 'HEIGHT',
          name: `card_title_${i}`,
          parentId: labelFrame.id,
        });
        if (titleNode) run('set_font_name', { nodeId: titleNode.id, family: titleFont.family, style: titleFont.style });
      }

      if (hasDesc) {
        const descFont = loadFontSafe('Noto Sans KR', 'Regular');
        const descNode = run('create_text', {
          x: padH, y: textStartY + titleBlockH + 4,
          width: textW,
          text: card.desc,
          fontSize: descSize,
          fontWeight: 400,
          fontColor: hex(descColor),
          textAlignHorizontal: toFigmaAlign(textAlign),
          textAutoResize: 'HEIGHT',
          name: `card_desc_${i}`,
          parentId: labelFrame.id,
        });
        if (descNode) run('set_font_name', { nodeId: descNode.id, family: descFont.family, style: descFont.style });
      }
    });

    console.log(`      · card-grid ${gridCols}열 ${cards.length}장 (${cardW}×${cardH}px/card) → ${wrapper.id}`);
    return cardH;
  }

  // ── ICON (icon-block) : SVG 아이콘 (id 추적 위해 named 프레임으로 감쌈) ──
  if (block.type === 'icon') {
    const size = block.size || 48;
    // 아이콘 실제 x 사용(회차12: goditor 위치가 좌/중 제각각 — 무조건 중앙정렬 금지). xFrac 없으면 중앙 폴백.
    const ix = (typeof block.xFrac === 'number')
      ? x + Math.round(block.xFrac * availableWidth)
      : x + Math.round((availableWidth - size) / 2);
    const wrap = run('create_frame', { x: ix, y, width: size, height: size, name: `icon_${block.id || ''}`, parentId });
    if (wrap) run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    if (block.svg && wrap) {
      const color = (block.color && block.color !== 'transparent') ? block.color : '#000000';
      const svg = String(block.svg).replace(/currentColor/g, color);
      const node = run('create_node_from_svg', { svg, parentId: wrap.id, x: 0, y: 0 }, { timeout: 12000 });
      if (node) run('resize_node', { nodeId: node.id, width: size, height: size });
    }
    return block.height || size;
  }

  // ── DIVIDER (divider-block) : 선 ──
  if (block.type === 'divider') {
    const weight = block.weight || 1;
    const padV = block.padV || 0;
    let lineW, lineH;
    if (block.dir === 'vertical') { lineW = weight; lineH = block.lineLength || 100; }
    else if (block.drawnW > 0) { lineW = Math.min(Math.round(block.drawnW), availableWidth); lineH = weight; }   // 0.9.13 277 — 앱에 그려진 폭(내보내기가 잼)
    else { lineW = Math.round(availableWidth * (block.widthPct || block.lineLength || 100) / 100); lineH = weight; }   // ★10 DIVIDER — drawnW 없는 JSON 에 widthPct 가 있으면 그것 · 없으면 옛 lineLength
    const lx = x + (block.dir !== 'vertical' && block.drawnW > 0 ? Math.max(0, Math.min(Math.round(block.drawnX || 0), availableWidth - lineW))
      : block.widthPct && block.align === 'left' ? 0 : block.widthPct && block.align === 'right' ? availableWidth - lineW : Math.round((availableWidth - lineW) / 2));
    const ly = y + padV;
    const line = run('create_frame', { x: lx, y: ly, width: Math.max(1, lineW), height: Math.max(1, lineH), name: `divider_${block.id || ''}`, parentId });
    if (line) run('set_fill_color', { nodeId: line.id, color: hex(block.color || '#cccccc') });
    return block.height || (padV * 2 + lineH);
  }

  // ── SHAPE (shape-block) : 도형(선/화살표/사각/원/다각형/별) — 회차12 fix: 회색박스→실제 SVG도형+회전 ──
  if (block.type === 'shape') {
    const w = Math.max(1, block.width || 75), h = Math.max(1, block.height || 75);
    const type = block.shapeType || 'rectangle';
    // 옛 JSON 은 그라데이션 CSS 문자열이 color 에 실려 온다 — paint 로 무효(검정)라 회색 폴백.
    const color = (block.color && !/gradient\s*\(/i.test(block.color)) ? block.color : '#cccccc';
    const paint = /^transparent$/i.test(color) ? 'none' : color;   // 표준 Fill F1 — 칠 없음('transparent') = SVG paint 'none'(Figma 가져오기가 확실히 «칠 없음»으로 읽는 꼴) · 다른 색은 그대로
    const sw = Number(block.strokeWidth) || 0;        // viewBox user-space 단위 (goditor와 동일)
    const rot = Number(block.rotation) || 0;          // deg, transform-origin center
    const half = sw / 2;
    const inset = Math.max(0, 100 - sw);
    const rr = Math.max(0, 50 - half);
    const DEFS = {
      rectangle: { vb: '0 0 100 100', fill: true,  inner: `<rect x="${half}" y="${half}" width="${inset}" height="${inset}"/>` },
      ellipse:   { vb: '0 0 100 100', fill: true,  inner: `<ellipse cx="50" cy="50" rx="${rr}" ry="${rr}"/>` },
      line:      { vb: '0 0 200 40',  fill: false, inner: `<line x1="10" y1="20" x2="190" y2="20" stroke-linecap="round"/>` },
      arrow:     { vb: '0 0 200 40',  fill: false, inner: `<line x1="10" y1="20" x2="172" y2="20" stroke-linecap="round"/><polygon points="170,10 194,20 170,30" fill="${paint}" stroke="none"/>` },
      polygon:   { vb: '0 0 200 180', fill: true,  inner: `<polygon points="100,8 194,172 6,172"/>` },
      star:      { vb: '0 0 200 190', fill: true,  inner: `<polygon points="100,8 122,70 188,70 135,110 155,172 100,132 45,172 65,110 12,70 78,70"/>` },
    };
    let def = DEFS[type] || DEFS.rectangle;
    /* ★SHAPE-STAR-FIGMA-EXPORT-FIXED-FORM-01 — 별은 보내는 쪽이 실어 준 캔버스 SVG(viewBox + polygon 점·별마다 칠)로 그린다(갯수·간격·통통함·둥글기).
       없거나 꼴이 틀리면 옛 별 하나 그대로. 글자를 SVG 에 꽂으므로 숫자·색 꼴만 받는다. */
    if (type === 'star' && /^0 0 \d+(\.\d+)? \d+(\.\d+)?$/.test(block.starViewBox || '') && Array.isArray(block.starPolygons) && block.starPolygons.length
        && block.starPolygons.every((p) => p && /^[-\d.,\s]+$/.test(p.points || '') && (p.fill === undefined || /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(p.fill)))) {
      def = { vb: block.starViewBox, fill: true, inner: block.starPolygons.map((p) => `<polygon points="${p.points}"${p.fill ? ` fill="${p.fill}"` : ''}/>`).join('') };
    }
    const [vbW, vbH] = def.vb.split(/\s+/).slice(2).map(Number);
    const cxv = vbW / 2, cyv = vbH / 2;
    // ★0919 QA: 그라데이션 = export 가 실어 준 캔버스 SVG def(id="g")를 그대로 — CSS 문자열을 fill 에 넣으면 무효 paint → 검정.
    //   color 는 단색 폴백(선·외곽선). def 가 없거나 면 없는 도형이면 기존 단색.
    const gradDef = (def.fill && typeof block.gradientDef === 'string' && /^<(linear|radial)Gradient[\s>]/.test(block.gradientDef)) ? block.gradientDef : '';
    const faceFill = def.fill ? (gradDef ? 'url(#g)' : paint) : 'none';
    /* ★표준 Stroke 단계 3-2 — 점선·끝·꼭짓점·Miter(보내는 쪽이 실어 줄 때만 · 꼴 검사 후 SVG style 로 · Figma SVG 가져오기가 dashPattern·strokeCap·strokeJoin 으로 읽는다) · 없으면 옛 문자열 그대로 */
    const _dash = /^[\d.]+( [\d.]+)*$/.test(block.strokeDasharray || '') ? block.strokeDasharray : '';
    const _cap = /^(butt|round|square)$/.test(block.strokeLinecap || '') ? block.strokeLinecap : '';
    const _join = /^(miter|bevel|round)$/.test(block.strokeLinejoin || '') ? block.strokeLinejoin : '';
    const _ml = Number.isFinite(block.strokeMiterlimit) && block.strokeMiterlimit >= 1 ? block.strokeMiterlimit : 0;
    /* ★도형 선 색(지디 261124) — 보내는 쪽 strokeColor(캔버스 shapeStrokeColor)가 있으면 선만 그 색 · 없으면 옛 그대로(면 색) · 화살촉(fill=currentColor)은 캔버스처럼 color = 면 색 그대로(실측: 캔버스 화살촉 fill = 면 색) */
    const strokeC = (typeof block.strokeColor === 'string' && /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(block.strokeColor.trim())) ? block.strokeColor.trim() : paint;
    const styleAttr = `color:${color};stroke-width:${sw};fill:${faceFill};stroke:${strokeC};`
      + (_dash ? `stroke-dasharray:${_dash};` : '') + (_cap ? `stroke-linecap:${_cap};` : '') + (_join ? `stroke-linejoin:${_join};` : '') + (_ml ? `stroke-miterlimit:${_ml};` : '');
    if (_cap) def = { ...def, inner: def.inner.replace(/stroke-linecap="round"/g, `stroke-linecap="${_cap}"`) };
    /* ★표준 Stroke 단계 5 — 선·화살표 끝점 = 보내는 쪽이 실어 준 캔버스 SVG(line/polyline/polygon/circle 만 · 숫자·알려진 낱말 속성만 — 글자를 SVG 에 꽂으므로 꼴 검사) · currentColor = 선 색 · 아니면 옛 DEFS */
    if ((type === 'line' || type === 'arrow') && typeof block.shapeInner === 'string' && /^(\s*<(line|polyline|polygon|circle)( (x1|y1|x2|y2|cx|cy|r|points|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-dasharray|data-end|data-end-main)="[-#\w., ]*")* ?(\/>|><\/(line|polyline|polygon|circle)>))+\s*$/.test(block.shapeInner)) {
      def = { ...def, inner: block.shapeInner.replace(/currentColor/g, paint) };
    }
    /* ★표준 Stroke 4-2b/4-3 — 사각형 면별(보내는 쪽 strokeSides [위,오른쪽,아래,왼쪽]) = 캔버스 _shapeInnerSVG 와 같은 SVG(면 + 변마다 선) · 꼴 틀리면 옛 rect */
    if (type === 'rectangle' && Array.isArray(block.strokeSides) && block.strokeSides.length === 4 && block.strokeSides.every((v) => Number.isFinite(v) && v >= 0)) {
      const [t, r, b, l] = block.strokeSides, ln = (x1, y1, x2, y2, w) => (w > 0 ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}" fill="none"/>` : '');
      def = { ...def, inner: `<rect x="0" y="0" width="100" height="100" stroke="none"/>` + ln(0, t / 2, 100, t / 2, t) + ln(100 - r / 2, 0, 100 - r / 2, 100, r) + ln(0, 100 - b / 2, 100, 100 - b / 2, b) + ln(l / 2, 0, l / 2, 100, l) };
    }   // 선·화살표 <line> 의 자기 속성이 물려받기를 이긴다(캔버스와 같은 손)
    /* ★327⑤ 둥근 사각형(radius) = 보내는 쪽이 실어 준 캔버스 path 하나(식 두 벌 금지 · 별 starPolygons 선례) — 숫자·M/H/V/A/L/Z 만 + 캔버스가 붙이는 fill·filter url(#id) 둘만(리뷰 ③ · 글자를 SVG 에 꽂으므로 꼴 검사 · 닻 ^$ · 따옴표·<> 못 끼움) · 꼴 틀리면 옛 rect · 면별 굵기보다 이김(캔버스와 같은 손) */
    if (type === 'rectangle' && Number(block.radius) >= 0 && typeof block.shapeInner === 'string' && /^<path d="[MHVALZ0-9 .\-]+"( fill="url\(#[\w-]+\)")?( filter="url\(#[\w-]+\)")?\s*\/?>(<\/path>)?$/.test(block.shapeInner)) {
      def = { ...def, inner: block.shapeInner };
    }
    const gOpen = rot ? `<g transform="rotate(${rot} ${cxv} ${cyv})">` : '';
    const gClose = rot ? `</g>` : '';
    const defsTag = gradDef ? `<defs>${gradDef}</defs>` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${def.vb}" preserveAspectRatio="none" style="${styleAttr}">${defsTag}${gOpen}${def.inner}${gClose}</svg>`;
    const wrap = run('create_frame', { x, y, width: w, height: h, name: `shape_${block.id || ''}`, parentId, ..._dropNoClip(block) });   // 110 🟥
    if (wrap) {
      run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
      const node = run('create_node_from_svg', { svg, parentId: wrap.id, x: 0, y: 0 }, { timeout: 12000 });
      if (node) run('resize_node', { nodeId: node.id, width: w, height: h });
      _setFx(node?.id || wrap?.id, block);   // 도형 그림자 = svg 노드(윤곽) · 없으면 감싼 프레임
      /* FX-GRADIENT-GAZE-01 원뿔형 — SVG 엔 conic 이 없어 위 SVG 는 linear 대역(투명 정지점)이다 ⇒ 칠이 있는 벡터 자식마다 모델의 GRADIENT_ANGULAR 를 덮어 쓴다 */
      if (node && def.fill && block.gradientModel && block.gradientModel.type === 'conic') {
        const paint = cssGradientToFigmaPaint(block.gradientModel, w, h);
        const info = paint ? run('get_node_info', { nodeId: node.id }) : null;
        const walk = (n) => { if (!n) return; if (/^(VECTOR|ELLIPSE|RECTANGLE|POLYGON|STAR|BOOLEAN_OPERATION)$/.test(n.type) && Array.isArray(n.fills) && n.fills.length) run('set_gradient', { nodeId: n.id, ...paint }); (n.children || []).forEach(walk); };
        walk(info?.document || info);
      }
      /* F7 숨김 — 칠이 SVG 글 안이라 «칠 있는 벡터 자식»마다 칠 visible:false(선은 stroke 라 그대로 · 원뿔 갈래와 같은 걸음 · 지디 (가)) */
      if (node && def.fill && block.fillHidden) {
        const info = run('get_node_info', { nodeId: node.id });
        const walk = (n) => { if (!n) return; if (/^(VECTOR|ELLIPSE|RECTANGLE|POLYGON|STAR|BOOLEAN_OPERATION)$/.test(n.type) && Array.isArray(n.fills) && n.fills.length) _hideFills(n.id); (n.children || []).forEach(walk); };
        walk(info?.document || info);
      }
    }
    return h;
  }

  // ── GRAPH (graph-block) : line/area=면적꺾은선, bar=막대 ──
  if (block.type === 'graph') {
    const items = block.items || [];
    const gh = block.height || 300;
    const gw = (block.width && block.width > 0 && block.width <= availableWidth) ? block.width : availableWidth;  // goditor 그래프 실폭(중앙정렬) — 회차12 80 차트 가로스케일 fix
    const gx = x + Math.round((availableWidth - gw) / 2);
    const wrap = run('create_frame', { x: gx, y, width: gw, height: gh, name: `graph_${block.id || ''}`, parentId });
    if (wrap) run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    if (wrap && items.length) {
      const n = items.length;
      const maxV = Math.max(...items.map(it => Number(it.value) || 0), 1);
      const font = loadFontSafe('Pretendard', 'Regular');
      const fontB = loadFontSafe('Pretendard', 'Bold');
      const isLine = (block.chartType === 'line' || block.chartType === 'area');
      const valH = 44, labH = 50;
      const plotTop = valH, plotH = Math.max(20, gh - valH - labH);
      if (isLine) {
        // 면적+꺾은선+점 (SVG), 값/축 라벨은 Figma 텍스트
        const padX = 60;  // goditor graph 내부 좌우 패딩 실측(회차12 80) — 30이면 plot이 더 넓어 점 퍼짐
        const plotW = gw - padX * 2;
        const xs = items.map((it, i) => padX + (n > 1 ? i * (plotW / (n - 1)) : plotW / 2));
        const ys = items.map(it => plotTop + plotH * (1 - (Number(it.value) || 0) / maxV));
        const base = plotTop + plotH;
        const linePts = xs.map((x, i) => `${Math.round(x)},${Math.round(ys[i])}`).join(' ');
        const areaPts = `${Math.round(xs[0])},${base} ${linePts} ${Math.round(xs[n - 1])},${base}`;
        const dots = xs.map((x, i) => `<circle cx="${Math.round(x)}" cy="${Math.round(ys[i])}" r="7" fill="#ffffff"/>`).join('');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${gw}" height="${gh}" viewBox="0 0 ${gw} ${gh}">`
          + `<polygon points="${areaPts}" fill="#666666" fill-opacity="0.45"/>`
          + `<polyline points="${linePts}" fill="none" stroke="#e0e0e0" stroke-width="3" stroke-linejoin="round"/>`
          + dots + `</svg>`;
        const node = run('create_node_from_svg', { svg, parentId: wrap.id, x: 0, y: 0 }, { timeout: 15000 });
        if (node) run('resize_node', { nodeId: node.id, width: gw, height: gh });
        items.forEach((it, i) => {
          const vn = run('create_text', { x: Math.round(xs[i] - 60), y: Math.max(0, Math.round(ys[i]) - 40), width: 120, text: String(it.value), fontSize: 24, fontWeight: 700, fontColor: hex('#ffffff'), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `gval_${i}`, parentId: wrap.id });
          if (vn) run('set_font_name', { nodeId: vn.id, family: fontB.family, style: fontB.style });
          const ln = run('create_text', { x: Math.round(xs[i] - 60), y: base + 12, width: 120, text: String(it.label || ''), fontSize: 22, fontWeight: 400, fontColor: hex('#888888'), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `glbl_${i}`, parentId: wrap.id });
          if (ln) run('set_font_name', { nodeId: ln.id, family: font.family, style: font.style });
        });
      } else {
        const gap = 24;
        const barW = Math.max(8, Math.floor((gw - gap * (n + 1)) / n));
        items.forEach((it, i) => {
          const bx = gap + i * (barW + gap);
          const v = Number(it.value) || 0;
          const bh = Math.max(2, Math.round(plotH * v / maxV));
          const by = plotTop + (plotH - bh);
          const bar = run('create_frame', { x: bx, y: by, width: barW, height: bh, name: `bar_${i}`, parentId: wrap.id });
          if (bar) { run('set_fill_color', { nodeId: bar.id, color: hex('#555555') }); run('set_corner_radius', { nodeId: bar.id, radius: 6 }); }
          const vn = run('create_text', { x: bx, y: Math.max(0, plotTop - 34), width: barW, text: String(it.value), fontSize: 24, fontWeight: 700, fontColor: hex('#ffffff'), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `gval_${i}`, parentId: wrap.id });
          if (vn) run('set_font_name', { nodeId: vn.id, family: fontB.family, style: fontB.style });
          const ln = run('create_text', { x: bx, y: plotTop + plotH + 12, width: barW, text: String(it.label || ''), fontSize: 22, fontWeight: 400, fontColor: hex('#888888'), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `glbl_${i}`, parentId: wrap.id });
          if (ln) run('set_font_name', { nodeId: ln.id, family: font.family, style: font.style });
        });
      }
    }
    return gh;
  }

  // ── STEP (step-block) : 흰 카드 + 원형 번호badge + 제목/설명 ──
  if (block.type === 'step') {
    const st = (block.steps && block.steps[0]) || {};
    const numSize = block.numSize || 50;
    const h = block.height || 80;
    const padX = 24, badgeGap = block.badgeGap || 20;
    const card = run('create_frame', { x, y, width: availableWidth, height: h, name: `step_${block.id || ''}`, parentId });
    if (!card) return h;
    run('set_fill_color', { nodeId: card.id, color: hex(block.cardBg || '#ffffff') });
    if (block.fillHidden) _hideFills(card.id);   // F7
    run('set_corner_radius', { nodeId: card.id, radius: 16 });
    const fontB = loadFontSafe('Pretendard', 'Bold');
    const font = loadFontSafe('Pretendard', 'Regular');
    // 번호 badge
    const by = Math.round((h - numSize) / 2);
    const badge = run('create_frame', { x: padX, y: by, width: numSize, height: numSize, name: 'step_badge', parentId: card.id });
    if (badge) {
      run('set_fill_color', { nodeId: badge.id, color: hex(block.numBg || '#222222') });
      run('set_corner_radius', { nodeId: badge.id, radius: Math.round(numSize / 2) });
      const numStr = block.badgeFormat === 'padded' ? String(block.startNumber).padStart(2, '0') : String(block.startNumber);
      const nfs = Math.round(numSize * 0.4);
      const nn = run('create_text', { x: 0, y: Math.round((numSize - nfs * 1.3) / 2), width: numSize, text: numStr, fontSize: nfs, fontWeight: 700, fontColor: hex(block.numColor || '#ffffff'), textAlignHorizontal: 'CENTER', textAutoResize: 'NONE', name: 'step_num', parentId: badge.id });
      if (nn) run('set_font_name', { nodeId: nn.id, family: fontB.family, style: fontB.style });
    }
    // 제목/설명
    const tx = padX + numSize + badgeGap;
    const tw = Math.max(40, availableWidth - tx - padX);
    const titleLines = Math.max(1, String(st.title || '').split('\n').length);
    const titleH = titleLines * (block.titleSize || 36) * 1.4;
    const hasDesc = !!st.desc;
    const totalTextH = titleH + (hasDesc ? (block.descSize || 24) * 1.4 + 4 : 0);
    let ty = Math.max(0, Math.round((h - totalTextH) / 2));
    if (st.title) {
      const tn = run('create_text', { x: tx, y: ty, width: tw, text: st.title, fontSize: block.titleSize || 36, fontWeight: 700, fontColor: hex(block.titleColor || '#222222'), textAlignHorizontal: 'LEFT', textAutoResize: 'HEIGHT', name: 'step_title', parentId: card.id });
      if (tn) run('set_font_name', { nodeId: tn.id, family: fontB.family, style: fontB.style });
    }
    if (hasDesc) {
      const dn = run('create_text', { x: tx, y: ty + Math.round(titleH) + 4, width: tw, text: st.desc, fontSize: block.descSize || 24, fontWeight: 400, fontColor: hex(block.descColor || '#888888'), textAlignHorizontal: 'LEFT', textAutoResize: 'HEIGHT', name: 'step_desc', parentId: card.id });
      if (dn) run('set_font_name', { nodeId: dn.id, family: font.family, style: font.style });
    }
    return h;
  }

  // ── BANNER02 (banner02-block) : 라운드 컬러박스 + 좌측 텍스트스택 + 우측 이미지 ──
  if (block.type === 'banner02') {
    const bw = block.bannerW || 780, bh = block.bannerH || 260;
    const bx = x + Math.max(0, Math.round((availableWidth - bw) / 2));
    const frame = run('create_frame', { x: bx, y, width: bw, height: bh, name: `banner02_${block.id || ''}`, parentId });
    if (!frame) return block.height || bh;
    run('set_fill_color', { nodeId: frame.id, color: /^transparent$/i.test(block.bg || '') ? { r: 1, g: 1, b: 1, a: 0 } : hex(block.bg || '#1a1f3d') });   // 표준 Fill F2-2 — 칠 없음 = 투명(hex() 는 # 아닌 글자를 흰색으로 읽는다 · 공용 함수는 안 고침)
    if (block.fillHidden) _hideFills(frame.id);   // F7
    for (const c of cornerRadiusCalls(frame.id, block.radius, block.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3) = 같은 값끼리 corners 가림막 · 없으면 옛 한 값
    // 우측 이미지(또는 플레이스홀더)
    if (block.imgW > 0) {
      const imgF = run('create_frame', { x: block.imgX || 0, y: block.imgY || 0, width: block.imgW, height: block.imgH, name: 'banner_img', parentId: frame.id });
      if (imgF) {
        run('set_corner_radius', { nodeId: imgF.id, radius: 12 });
        if (block.imgSrc) {
          // 이미지 있을 때만 회색 베이스(로드 전) 후 이미지 적용. 빈 슬롯은 투명(goditor 체커보드 숨김 일치).
          run('set_fill_color', { nodeId: imgF.id, color: { r: 0.84, g: 0.84, b: 0.84, a: 1 } });
          const st = block.imgSrc.startsWith('data:') ? 'base64' : 'url';
          const src = block.imgSrc.startsWith('data:') ? block.imgSrc.split(',')[1] : block.imgSrc;
          run('set_image_fill', { nodeId: imgF.id, imageSource: src, sourceType: st, scaleMode: 'FILL' }, { timeout: 15000 });
        } else {
          run('set_fill_color', { nodeId: imgF.id, color: { r: 1, g: 1, b: 1, a: 0 } });
        }
      }
    }
    // 좌측 텍스트 스택
    const fontR = loadFontSafe('Pretendard', 'Regular');
    const fontB = loadFontSafe('Pretendard', 'Bold');
    let cy = block.textY || 35;
    const tw = block.textW || (bw - (block.textX || 36) - 40);
    for (const ln of (block.lines || [])) {
      cy += ln.gapTop || 0;
      const fnt = (ln.weight >= 600 || ln.kind === 'title') ? fontB : fontR;
      const tn = run('create_text', { x: block.textX || 36, y: Math.round(cy), width: tw, text: ln.text, fontSize: ln.size || 16, fontWeight: (ln.weight >= 600 || ln.kind === 'title') ? 700 : 400, fontColor: hex(ln.color || '#ffffff'), textAlignHorizontal: 'LEFT', textAutoResize: 'HEIGHT', name: `banner_${ln.kind || 'line'}`, parentId: frame.id });
      if (tn) run('set_font_name', { nodeId: tn.id, family: fnt.family, style: fnt.style });
      const lc = Math.max(1, String(ln.text || '').split('\n').length);
      cy += lc * (ln.size || 16) * 1.35;
    }
    return block.height || bh;
  }

  // ── COMPARISON (comparison-block) : 2열 비교 카드(헤더+행, featured 강조) ──
  // goditor comparison-block.js 레이아웃과 일치: featured열 폭=baseW×featScale, 인접칼럼 overlap 겹침,
  // featured는 header/row/gap·폰트 ×featScale, muted bg=#e9ebef(회차12 imac 실측 rgb233,235,239), 공통 중심선 정렬.
  if (block.type === 'comparison') {
    const cols = block.cols || [];
    const N = cols.length || 2;
    const compW = Math.min(block.compW || 720, availableWidth);
    const cx = x + Math.round((availableWidth - compW) / 2);
    const padX = Math.max(0, block.padX || 0);              // goditor .comparison padding (회차12 z8lg3v4)
    const contentW = Math.max(120, compW - padX * 2);
    const headerH = block.headerH || 72, rowH = block.rowH || 74, rowGap = block.rowGap || 12;
    const nRows = Math.max(0, ...cols.map(c => (c.rows || []).length));
    const featScale = block.featScale || 1.2;
    const overlap = block.overlap || 32;
    const baseW = Math.round((contentW + overlap * (N - 1)) / ((N - 1) + featScale));
    const featW = Math.round(baseW * featScale);
    const titleFont = block.titleFont || 38, rowFont = block.rowFont || 32;
    // 행별 높이: 이미지행(체커보드 빈슬롯 포함)은 rowHeights[ri] 예약해야 후속 텍스트행 정렬 일치(회차12 z8lg3v4)
    const rowHeights = Array.isArray(block.rowHeights) ? block.rowHeights : [];
    const baseRowH = (ri) => { const o = Number(rowHeights[ri]); return (Number.isFinite(o) && o > 0) ? o : rowH; };
    const colHeightOf = (isFeat) => {
      const hH = isFeat ? Math.round(headerH * featScale) : headerH;
      const gap = isFeat ? Math.round(rowGap * featScale) : rowGap;
      let acc = hH;
      for (let ri = 0; ri < nRows; ri++) acc += (isFeat ? Math.round(baseRowH(ri) * featScale) : baseRowH(ri)) + gap;
      return acc + 20;
    };
    const featColH = colHeightOf(true);
    const totalH = block.height || featColH;
    const fontB = loadFontSafe('Pretendard', 'Bold');
    const wrap = run('create_frame', { x: cx, y, width: compW, height: totalH, name: `comparison_${block.id || ''}`, parentId });
    if (!wrap) return totalH;
    run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    // 인접 칼럼 overlap 겹침 → x를 (폭-overlap)씩 누적. featured(보통 마지막)가 나중 생성돼 위로 올라옴.
    let colX = padX;
    cols.forEach((col, i) => {
      const isFeat = i === block.featured;
      const sc = isFeat ? featScale : 1;
      const cw = isFeat ? featW : baseW;
      const ch = colHeightOf(isFeat);
      const colY = Math.round((featColH - ch) / 2);
      const hH = Math.round(headerH * sc), rH = Math.round(rowH * sc), gap = Math.round(rowGap * sc);
      const tFont = Math.round(titleFont * sc), rFont = Math.round(rowFont * sc);
      const card = run('create_frame', { x: colX, y: colY, width: cw, height: ch, name: `cmp_col_${i}`, parentId: wrap.id });
      if (card) {
        run('set_fill_color', { nodeId: card.id, color: hex(col.bg || (isFeat ? '#ffffff' : '#e9ebef')) });
        for (const c of cornerRadiusCalls(card.id, block.radius || 20, block.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3) — 옛 줄처럼 강조 칸 배율 없이
        const titleColor = isFeat ? '#111111' : '#999999';
        const rowColor = isFeat ? '#222222' : '#aaaaaa';
        /* 0.9.13 272 — 칸 글 굵기 = 캔버스(comparison-block.js:584-591 강조 600 · 보통 400) · 글꼴 스타일도 같은 굵기(전엔 늘 Bold) */
        const rowW = isFeat ? 600 : 400, fontRow = loadFontSafe('Pretendard', toFigmaFontStyle(rowW));
        const ht = run('create_text', { x: 0, y: Math.round((hH - tFont) / 2) + 8, width: cw, text: col.title || '', fontSize: tFont, fontWeight: 700, fontColor: hex(titleColor), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `cmp_h_${i}`, parentId: card.id });
        if (ht) run('set_font_name', { nodeId: ht.id, family: fontB.family, style: fontB.style });
        let ryAcc = hH;
        (col.rows || []).forEach((r, ri) => {
          // 행 객체화(회차12): image 행은 텍스트 안 그림(빈슬롯=goditor 숨김)+높이는 예약(정렬), text 행만 텍스트.
          const isObj = r && typeof r === 'object';
          const rType = isObj ? r.type : 'text';
          const rText = isObj ? (r.text != null ? String(r.text) : '') : String(r);
          const effRowH = isFeat ? Math.round(baseRowH(ri) * featScale) : baseRowH(ri);
          const ryTop = ryAcc;
          ryAcc += effRowH + gap;
          if (rType === 'image') {
            const src = isObj ? (r.imgSrc || '') : '';
            // 0914 cmp-unify M5 — 그림 위 + 글 아래: 글이 있으면 아래 띠(에디터 comparison-block.js cmpImgCapH 와 같은 식) · 없으면 옛 명령 그대로
            const capOn = isObj && (r.cap === 1 || r.cap === true || r.cap === '1');   // 3회차 ⑥ — 에디터 CMP_ROW_KEEP.cap 과 같은 정규화(렌더러는 에디터 모듈을 못 읽어 같은 식을 적는다)
            const capH = (capOn && rText.trim()) ? Math.round(rFont * 1.5) + 12 : 0;   // QA 261125 M⑴ — cap 없는 글(옛 문서 남은 글) = 옛 명령
            const imgH = effRowH - capH;
            const rRedact = isObj ? r.redact : null;   // ★1012t1D4 셀 블러 — 에디터가 원본 대신 덮개 색만 싣는다
            if (rRedact) {
              const imf = run('create_frame', { x: 0, y: ryTop, width: cw, height: imgH, name: `cmp_img_${i}_${ri}`, parentId: card.id });
              if (imf) run('set_fill_color', { nodeId: imf.id, color: hex(rRedact.cover) });
            } else if (src) {
              const imf = run('create_frame', { x: 0, y: ryTop, width: cw, height: imgH, name: `cmp_img_${i}_${ri}`, parentId: card.id });
              if (imf) {
                let b64 = '';
                try {
                  if (src.startsWith('data:')) b64 = src.split(',')[1];   // ★SEC ④ file:// 는 안 읽는다 — main(figma-upload-sanitize)이 허용된 것만 data: 로 바꿔 준다
                } catch (e) {}
                if (b64) {
                  const fit = (isObj && r.imgFit === 'contain') ? 'FIT' : 'FILL';
                  run('set_image_fill', { nodeId: imf.id, imageSource: b64, sourceType: 'base64', scaleMode: fit }, { timeout: 25000 });
                  /* 0.9.13 273 — 위치·확대 = CROP 변환(표 칸 그림과 같은 식)
                     shortcut: 그림 실비율 모름 → 칸 비율과 같다고 보고 창(1/s)·자리((1−1/s)·p)만 · contain(FIT) 칸은 변환 안 함 — 맞지 않으면 내보내기에 naturalW/H 를 싣는다 */
                  const s = (Number(r.imgScale) || 100) / 100, px = (r.imgX ?? 50) / 100, py = (r.imgY ?? 50) / 100;
                  if (fit === 'FILL' && (s > 1 || px !== 0.5 || py !== 0.5)) run('apply_image_transform', { nodeId: imf.id, scaleMode: 'CROP', scale: 1 / s, translateX: (1 - 1 / s) * px, translateY: (1 - 1 / s) * py });
                } else run('set_fill_color', { nodeId: imf.id, color: { r: 1, g: 1, b: 1, a: 0 } });
              }
            }
            // src 없으면 placeholder 빈슬롯 → goditor처럼 아무것도 안 그림(텍스트 노출 방지)
            if (capH) {
              const ct = run('create_text', { x: 0, y: ryTop + imgH + Math.round((capH - rFont) / 2), width: cw, text: rText, fontSize: rFont, fontWeight: rowW, fontColor: hex(rowColor), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `cmp_rc_${i}_${ri}`, parentId: card.id });
              if (ct) run('set_font_name', { nodeId: ct.id, family: fontRow.family, style: fontRow.style });
            }
          } else {
            /* B3(PLAN-cmp-B 「산출」) — 칸 서식 키 11(내보내기가 CMP_ROW_KEEP 로 거른 값 · 렌더러는 에디터 모듈을 못 읽어 이름을 적는다) · 칸 키 > 칼럼 기본
               ⛔키가 하나도 없으면 옛 명령 그대로(F0 바이트 자) */
            const F = isObj ? r : {};
            const hasFmt = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textDecoration', 'lineHeight', 'letterSpacing', 'textAlign', 'cellVAlign', 'textColor', 'cellBg'].some((k) => F[k] != null && F[k] !== '');
            if (!hasFmt) {
              const ry = ryTop + Math.round((effRowH - rFont) / 2);
              const rt = run('create_text', { x: 0, y: ry, width: cw, text: rText, fontSize: rFont, fontWeight: rowW, fontColor: hex(rowColor), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `cmp_r_${i}_${ri}`, parentId: card.id });
              if (rt) run('set_font_name', { nodeId: rt.id, family: fontRow.family, style: fontRow.style });
            } else {
              const fs = F.fontSize || rFont, fw = F.fontWeight || rowW, tH = Math.round(fs * (F.lineHeight || 1));
              const ry = ryTop + (F.cellVAlign === 'top' ? 0 : F.cellVAlign === 'bottom' ? effRowH - tH : Math.round((effRowH - tH) / 2));   // 캔버스 = flex align-items(세로 여백 0)
              if (F.cellBg) {   // 칸 바탕 = 칸 크기 사각 · 글보다 먼저(뒤에 깔림)
                const bg = run('create_frame', { x: 0, y: ryTop, width: cw, height: effRowH, name: `cmp_rbg_${i}_${ri}`, parentId: card.id });
                if (bg) run('set_fill_color', { nodeId: bg.id, color: hex(F.cellBg) });
              }
              const side = F.textAlign === 'left' || F.textAlign === 'right';   // 캔버스 글 칸 좌우 여백 12(comparison-block.js 글 칸 padding)
              // shortcut: 그림 인셋(insetL/R)은 JSON 에 없어 여백 12 만 · 인셋 있는 칸의 좌/우 정렬이 어긋나면 내보내기에 인셋을 싣는다
              const rt = run('create_text', { x: side ? 12 : 0, y: ry, width: side ? cw - 24 : cw, text: rText, fontSize: fs, fontWeight: fw, fontColor: hex(F.textColor || rowColor), textAlignHorizontal: side ? toFigmaAlign(F.textAlign) : 'CENTER', textAutoResize: 'HEIGHT', name: `cmp_r_${i}_${ri}`, parentId: card.id });
              if (rt) {
                let font = fontRow;   // 글꼴·굵기·기울임 키가 없으면 칼럼 기본 굵기 글꼴
                if (F.fontFamily || F.fontWeight || F.fontStyle) {
                  const fam = (F.fontFamily ? String(F.fontFamily).split(',')[0].replace(/['"]/g, '').trim() : '') || 'Pretendard';
                  const st = toFigmaFontStyle(fw);
                  const it = F.fontStyle === 'italic' ? loadFontSafe(fam, st === 'Regular' ? 'Italic' : `${st} Italic`) : null;
                  font = (it && it.family === fam && /Italic/.test(it.style)) ? it : loadFontSafe(fam, st);   // 기울임 글꼴 없으면(Pretendard) 같은 굵기 바로 선 글꼴 — Noto 폴백으로 새지 않게
                }
                run('set_font_name', { nodeId: rt.id, family: font.family, style: font.style });
                if (F.textDecoration) run('set_text_decoration', { nodeId: rt.id, textDecoration: /underline/.test(F.textDecoration) ? 'UNDERLINE' : 'STRIKETHROUGH' });   // Figma 는 하나만 — 둘 다면 밑줄
                if (F.lineHeight) run('set_line_height', { nodeId: rt.id, lineHeight: F.lineHeight * fs, unit: 'PIXELS' });   // 글 블럭과 같은 꼴(배 × 크기 px)
                if (F.letterSpacing) run('set_letter_spacing', { nodeId: rt.id, letterSpacing: F.letterSpacing, unit: 'PIXELS' });
              }
            }
          }
        });
      }
      colX += cw - overlap;
    });
    return totalH;
  }

  // ── MOCKUP (mockup-block) : 디바이스 프레임 이미지 (main 이 file:// → data: 로 바꿔 준다 · SEC ④) ──
  if (block.type === 'mockup') {
    const w = block.width || 575;
    const h = block.height || 400;
    const mx = x + Math.round((availableWidth - w) / 2);  // goditor는 mockup 중앙정렬(회차12 17rm9jg/lm3x38k 실측 x=(secW-w)/2)
    // 디바이스 PNG 투명 화면영역이 흰 배경 비치는 것 방지: mockup 프레임 아래(z하위)에 dark 스크린 사각형 먼저 생성
    // → PNG 화면(투명)으로 dark가 비쳐 goditor 검정화면과 일치. (set_image_fill이 fills를 replace해도 별 레이어라 안전)
    if (block.imgSrc) {
      const _sbg = run('create_frame', { x: mx, y: y + (block.offsetY || 0), width: w, height: h, name: `mockup_screenbg_${block.id || ''}`, parentId });
      if (_sbg) run('set_fill_color', { nodeId: _sbg.id, color: { r: 0.07, g: 0.07, b: 0.07, a: 1 } });
    }
    /* FIGMA-EXPORT-MOCKUP-SCREEN-MISSING-01 — 화면 그림(보내는 쪽 block.screen · .mkp-screen 의 % 상자)을 틀 «아래» 층에 채운다.
       shortcut: 화면 쪽은 CSS «top center / cover» 인데 Figma FILL 은 가운데 기준 자르기 — 화면보다 긴 그림이면 위아래 자르는 자리가 다르다. */
    const _scr = block.screen;
    if (_scr && typeof _scr.src === 'string' && _scr.src.startsWith('data:')) {
      const sw = Math.max(1, Math.round(w * (_scr.w || 0) / 100)), sh = Math.max(1, Math.round(h * (_scr.h || 0) / 100));
      const sn = run('create_frame', { x: mx + Math.round(w * (_scr.l || 0) / 100), y: y + (block.offsetY || 0) + Math.round(h * (_scr.t || 0) / 100), width: sw, height: sh, name: `mockup_screen_${block.id || ''}`, parentId });
      if (sn) {
        run('set_image_fill', { nodeId: sn.id, imageSource: _scr.src.split(',')[1], sourceType: 'base64', scaleMode: 'FILL' }, { timeout: 25000 });
        const rr = String(_scr.radius || ''), rv = parseFloat(rr) || 0;
        const rad = /%$/.test(rr) ? Math.round(Math.min(sw, sh) * rv / 100) : rv;   // shortcut: % 둥글기는 짧은 변 기준 한 값(CSS 는 가로·세로 따로)
        if (rad > 0) run('set_corner_radius', { nodeId: sn.id, radius: rad });
      }
    }
    const frame = run('create_frame', { x: mx, y: y + (block.offsetY || 0), width: w, height: h, name: `mockup_${block.id || ''}`, parentId });
    if (!frame) return h;
    let b64 = '';
    try {
      if (block.imgSrc && block.imgSrc.startsWith('data:')) {   // ★SEC ④ file:// 는 안 읽는다(위 비교표 칸 주석)
        b64 = block.imgSrc.split(',')[1];
      }
    } catch (e) {}
    if (b64) run('set_image_fill', { nodeId: frame.id, imageSource: b64, sourceType: 'base64', scaleMode: 'FIT' }, { timeout: 25000 });
    else run('set_fill_color', { nodeId: frame.id, color: { r: 0.84, g: 0.84, b: 0.84, a: 1 } });
    return h;
  }

  // ── LINER (liner-block) : 곡선텍스트 SVG 임베드 (id 추적 위해 named 프레임 래핑) ──
  if (block.type === 'liner') {
    const h = block.height || 56;
    const w = block.width || availableWidth;
    const wrap = run('create_frame', { x, y, width: w, height: h, name: `liner_${block.id || ''}`, parentId });
    if (wrap) {
      run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
      if (block.svg) {
        const node = run('create_node_from_svg', { svg: block.svg, parentId: wrap.id, x: 0, y: 0 }, { timeout: 15000 });
        if (node) run('resize_node', { nodeId: node.id, width: w, height: h });
      }
    }
    return h;
  }

  // ── LAUREL (laurel-block) : 중앙 텍스트 + 좌우 월계관 잎 SVG ──
  if (block.type === 'laurel') {
    const cell = (block.cells && block.cells[0]) || {};
    const lines = cell.lines || [];
    const h = block.height || 116;
    const wrap = run('create_frame', { x, y, width: availableWidth, height: h, name: `laurel_${block.id || ''}`, parentId });
    if (!wrap) return h;
    run('set_fill_color', { nodeId: wrap.id, color: { r: 1, g: 1, b: 1, a: 0 } });
    const fontB = loadFontSafe('Pretendard', 'Bold');
    const totalTextH = lines.reduce((a, l) => a + (l.fontSize || 28) * 1.3, 0);
    let cy = Math.round((h - totalTextH) / 2);
    lines.forEach((l, i) => {
      const tn = run('create_text', { x: 0, y: cy, width: availableWidth, text: l.text || '', fontSize: l.fontSize || 28, fontWeight: l.fontWeight || 500, fontColor: hex(l.color || '#000000'), textAlignHorizontal: 'CENTER', textAutoResize: 'HEIGHT', name: `laurel_t${i}`, parentId: wrap.id });
      if (tn) run('set_font_name', { nodeId: tn.id, family: fontB.family, style: fontB.style });
      cy += Math.round((l.fontSize || 28) * 1.3);
    });
    if (block.leafSvg && Array.isArray(block.leaves) && block.leaves.length) {
      // 실측 leaf geometry 사용 + 좌우반전(scaleX -1)은 SVG 자체를 flip (플러그인 flip 명령 없음)
      const leafColor = cell.leafColor || '#000000';
      const baseSvg = String(block.leafSvg).replace(/currentColor/g, leafColor);
      block.leaves.forEach((lv) => {
        let svg = baseSvg;
        if (lv.flip) {
          const m = /viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)/.exec(svg);
          const vw = m ? parseFloat(m[1]) : 170;
          svg = svg.replace(/(<svg[^>]*?>)/, `$1<g transform="translate(${vw} 0) scale(-1 1)">`)
                   .replace(/<\/svg>\s*$/, '</g></svg>');
        }
        const lx = Math.round((lv.xFrac || 0) * availableWidth);
        const lw = Math.max(8, Math.round((lv.wFrac || 0) * availableWidth));
        const node = run('create_node_from_svg', { svg, parentId: wrap.id, x: lx, y: lv.y }, { timeout: 12000 });
        if (node) run('resize_node', { nodeId: node.id, width: lw, height: lv.h });
      });
    } else if (block.leafSvg) {
      const leafColor = cell.leafColor || '#000000';
      const svg = String(block.leafSvg).replace(/currentColor/g, leafColor);
      const leafH = h, leafW = Math.max(20, Math.round(leafH * 170 / 324));
      const textHalf = Math.round(availableWidth * 0.28);
      const lx = Math.max(0, Math.round(availableWidth / 2 - textHalf - leafW - 12));
      const lf = run('create_node_from_svg', { svg, parentId: wrap.id, x: lx, y: 0 }, { timeout: 12000 });
      if (lf) run('resize_node', { nodeId: lf.id, width: leafW, height: leafH });
      const rx = Math.round(availableWidth / 2 + textHalf + 12);
      const rt = run('create_node_from_svg', { svg, parentId: wrap.id, x: rx, y: 0 }, { timeout: 12000 });
      if (rt) run('resize_node', { nodeId: rt.id, width: leafW, height: leafH });
    }
    return h;
  }

  // ── GENERIC 폴백 (잔여) : 높이+배경+텍스트 ──
  if (block.type === 'generic') {
    const w = block.width || availableWidth;
    const h = block.height || 0;
    const fx = x + Math.max(0, Math.round((availableWidth - w) / 2));
    /* VECTOR-OUTLINE-STROKE-01 r4 ①(지디 ⓐ) — 외곽선 벡터 = 보내는 쪽 svg 가 상자보다 svgPad(m)씩 넓다 · 꼴 맞는 값(0 < m ≤ 20 = 굵기 상한 40 의 반)만 · 없으면 0 = 옛 명령 */
    const { svgPad: _sp } = block;   // 구조 분해 — figma-generic-drops-svg F1 은 svg 몸 갈래 밖에서 «블럭 점 svg» 글자를 센다
    const _pad = block.kind === 'vector' && typeof _sp === 'number' && Number.isFinite(_sp) && _sp > 0 && _sp <= 20 ? _sp : 0;
    const frame = run('create_frame', { x: fx, y, width: Math.max(1, w), height: Math.max(1, h || 1), name: `${block.kind || 'block'}_${block.id || ''}`, parentId, ...(_pad ? { clipsContent: false } : block.kind === 'vector' ? _dropNoClip(block) : {}) });   // 외곽선 바깥 반이 상자 밖 · 110 🟨 바깥 그림자 벡터도(그림자를 svg 노드에 거는 갈래) · 둘 다 없으면 키 0
    if (frame) {
      const bgc = (block.bg || '').trim();
      if (bgc.startsWith('#') || bgc.startsWith('rgb')) { run('set_fill_color', { nodeId: frame.id, color: hex(bgc) }); if (block.fillHidden) _hideFills(frame.id); }   // F7
      else run('set_fill_color', { nodeId: frame.id, color: { r: 1, g: 1, b: 1, a: 0 } });
      for (const c of cornerRadiusCalls(frame.id, block.radius, block.corners)) run('set_corner_radius', c);   // 모서리 따로(7-3) = 같은 값끼리 corners 가림막 · 없으면 옛 한 값
      applyBorder(frame.id, block.border);   // 표준 Stroke 4-3 — 모달 테두리 · 그리드 블럭 외곽선(G17 면별)
      /* FIGMA-EXPORT-GRID-IMAGES-MISSING-01 — 그리드 칸 그림(보내는 쪽 block.images · 블럭 왼위 기준 레이아웃 px)을 글 «아래» 층에 채운다 */
      (block.images || []).forEach((im, i) => {
        if (!im || typeof im.src !== 'string' || !im.src.startsWith('data:')) return;
        const iw = Math.max(1, im.w || 1), ih = Math.max(1, im.h || 1);
        const n = run('create_frame', { x: im.x || 0, y: im.y || 0, width: iw, height: ih, name: `gimg_${i}`, parentId: frame.id });
        if (!n) return;
        run('set_image_fill', { nodeId: n.id, imageSource: im.src.split(',')[1], sourceType: 'base64', scaleMode: 'FILL' }, { timeout: 25000 });
        if (im.circle) run('set_corner_radius', { nodeId: n.id, radius: Math.round(Math.min(iw, ih) / 2) });
      });
      /* VECTOR-FIGMA-EXPORT-DROPS-SVG-01 — 벡터 블럭(kind 'vector')은 svg 가 몸이다 → 프레임 안에 그린다(옛: 빈 프레임).
         보내는 쪽 svg 는 화면 렌더(뿌리 width/height 100%) — 블럭 크기 숫자로 바꿔 넣는다. 그 밖 generic 의 svg 는 종전대로 안 그림(겹쳐 그릴 위험 · 별건).
         FIGMA-ANNOTATION-LINE-ANCHOR-MISSING-01 — 주석(kind 'annotation')도 svg 가 선·앵커 점이다(라벨은 texts) → 같이 그린다 · 고른 동안만 사는 손잡이(.annot-handle)는 뺀다. */
      /* F8 ③⑤⑥(시트 83행 FIGMA-EXPORT-EMPTY-FRAME-COUPON-ZOOM-BRIDGE-01 · 실측: 이 조건 하나 때문에 쿠폰·줌·브리지가 Figma 에 «투명 빈 프레임») — 몸이 svg 인 셋도 그린다
         쿠폰 svg 의 <text> 는 generic 글 모음(tb-* 등)에 안 잡혀 겹쳐 그리지 않는다 · 그 밖 generic svg(어노 등)는 종전대로 안 그림 */
      if ((_SVG_BODY_KINDS.includes(block.kind) || block.kind === 'annotation') && typeof block.svg === 'string' && /^\s*<svg\b/i.test(block.svg)) {   // 어노 = 0.9.14 row 70(svg 선·앵커 · 손잡이 뺌) · 나머지 = F8 _SVG_BODY_KINDS
        const vw = Math.max(1, w) + 2 * _pad, vh = Math.max(1, h || 1) + 2 * _pad;   // _pad = 외곽선 벡터만(그 밖 0 = 옛 값)
        let vsvg = block.svg.replace(/<(\w+)\b[^>]*\bclass="[^"]*\bannot-handle\b[^"]*"[^>]*?(\/>|>\s*<\/\1>)/g, '')
          .replace(/^\s*<svg\b([^>]*)>/i, (m, at) => `<svg${at.replace(/\s(width|height)\s*=\s*("[^"]*"|'[^']*')/gi, '')} width="${vw}" height="${vh}">`);
        /* 85행 — vector-effect="non-scaling-stroke"(별 스티커 안쪽 고리 등) 는 Figma SVG 가져오기가 선을 버린다(미카사 2차: 고리 벡터 strokes 0 · 보낸 svg 엔 stroke 있음 = 가설: 이 속성)
           ⇒ 속성을 빼고 선 굵기를 화면과 같은 px 로 viewBox 단위로 바꿔 넣는다(viewBox 100 · 그린 크기 60 → 1.2px = 2 단위) · 이 속성 없는 svg 는 손 0 */
        const _vb = /viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(vsvg);
        if (_vb && /vector-effect\s*=\s*["']non-scaling-stroke["']/i.test(vsvg)) {
          const _k = Math.max(parseFloat(_vb[1]) / vw, parseFloat(_vb[2]) / vh) || 1;   // 화면 1px = viewBox _k 단위(늘림 없음 기준 · 비균등이면 굵은 쪽)
          vsvg = vsvg.replace(/<([a-z]+)\b([^>]*?)\svector-effect\s*=\s*["']non-scaling-stroke["']([^>]*)>/gi, (m, tag, a1, a2) => {
            const at = a1 + a2; const sw = /\sstroke-width\s*=\s*["']([\d.]+)["']/i.exec(at);
            const nsw = +(((sw ? parseFloat(sw[1]) : 1) * _k).toFixed(3));
            const body = sw ? at.replace(sw[0], ` stroke-width="${nsw}"`) : at.replace(/\s*\/?\s*$/, (e) => ` stroke-width="${nsw}"${e.includes('/') ? ' /' : ''}`);
            return `<${tag}${body}>`;
          });
        }
        const vn = run('create_node_from_svg', { svg: vsvg, parentId: frame.id, x: -_pad, y: -_pad }, { timeout: 15000 });
        if (block.kind === 'vector') _setFx(vn?.id, block);   // 벡터 그림자 = svg 노드(윤곽 · 지디 ⓐ) · 프레임에 걸면 상자 그림자
        if (vn) run('resize_node', { nodeId: vn.id, width: vw, height: vh });
        /* F7 숨김 — 브리지 = 칠 있는 벡터(몸 path)마다 칠 눈 끔(도형과 같은 걸음) · 쿠폰·줌은 보낸 svg 가 «캔버스가 숨김으로 그린 그림»(몸 칠 이미 투명)이라 걷지 않음
           ⛔걸으면 쿠폰 스텁(다른 부위 색) 칠까지 끈다 · 한계: 쿠폰·줌 숨김은 Figma 에서 «칠 눈 꺼짐»이 아니라 «칠 없음»으로 보임(색을 svg 가 안 실음) */
        if (vn && block.fillHidden && block.kind === 'bridge') {
          const info = run('get_node_info', { nodeId: vn.id });
          const walk = (n) => { if (!n) return; if (/^(VECTOR|ELLIPSE|RECTANGLE|POLYGON|STAR|BOOLEAN_OPERATION)$/.test(n.type) && Array.isArray(n.fills) && n.fills.length) _hideFills(n.id); (n.children || []).forEach(walk); };
          walk(info?.document || info);
        }
      }
      const font = loadFontSafe('Pretendard', 'Regular');
      (block.texts || []).forEach((t, i) => {
        /* FIGMA-GRID-CELL-TEXT-NOT-EXPORTED-01 — 보내는 쪽이 화면에서 잰 폭(t.w)을 실었으면 그 자리·폭·정렬 그대로(y 0 도 참값). 없으면 옛 셈. */
        const sized = typeof t.w === 'number' && t.w > 0;
        const tx = Math.max(0, t.x || 0), ty = Math.max(0, sized ? (t.y || 0) : (typeof t.y === 'number' && t.y) ? t.y : i * 44);
        const tw = parseInt(t.fw) || 400, tf = tw === 400 ? font : loadFontSafe('Pretendard', toFigmaFontStyle(tw));   // 85행 — 보낸 굵기(fw · 쿠폰 «12만원»·스티커 «NEW» 굵게) · 안 보냈으면 옛 그대로 Regular
        /* 85행 미카사 3차 T1 — 한 줄 글(잰 폭 있고 줄바꿈 없음)을 앱 DOM 폭으로 고정하면 Figma 글꼴 폭이 조금만 넓어도 «12»→«1/2» 로 꺾임
           ⇒ 한 줄 글 = 폭 고정 안 함(WIDTH_AND_HEIGHT) · 가운데·오른쪽이면 잰 상자 기준으로 자리 맞춤(get_node_info 폭 → move_node) · 여러 줄·폭 안 잰 글 = 옛 그대로 */
        const oneLine = sized && !/[\r\n]/.test(String(t.t || ''));
        const al = sized && ['CENTER', 'RIGHT'].includes(t.align) ? t.align : 'LEFT';
        const tn = run('create_text', { x: tx, y: ty, ...(oneLine ? {} : { width: sized ? t.w : Math.max(20, w - tx) }), text: t.t, fontSize: t.fs || 24, fontWeight: tw, fontColor: hex(t.color || '#111111'), textAlignHorizontal: al, textAutoResize: oneLine ? 'WIDTH_AND_HEIGHT' : 'HEIGHT', name: `gtext_${i}`, parentId: frame.id });
        if (tn) {
          run('set_font_name', { nodeId: tn.id, family: tf.family, style: tf.style }); applyTextRanges(tn.id, t.ranges, tf.family, { run, loadFontSafe, hex });
          if (oneLine && al !== 'LEFT') {
            const nw = run('get_node_info', { nodeId: tn.id })?.absoluteBoundingBox?.width;
            if (nw > 0) run('move_node', { nodeId: tn.id, x: Math.round(al === 'CENTER' ? tx + (t.w - nw) / 2 : tx + t.w - nw), y: ty });
          }
        }
      });
    }
    return h;
  }

  return 0;
}

// ─── MAIN ────────────────────────────────────────────────────────
const data        = JSON.parse(readFileSync(JSON_PATH, 'utf-8'));
const { meta, sections } = data;
const canvasWidth = meta.canvasWidth || 860;
const sectionGap  = meta.theme?.sectionGap || 28;

console.log(`\n🎨 sangpe → Figma 변환 시작`);
console.log(`   캔버스: ${canvasWidth}px  섹션: ${sections.length}개  섹션 간격: ${sectionGap}px\n`);

// ─── Figma 연결 확인 ─────────────────────────────────────────────
const pingResult = run('get_document_info', {}, { timeout: 6000 });
if (!pingResult) {
  console.error('❌ Figma 연결 실패: 채널 ID를 확인하거나 Figma 플러그인이 실행 중인지 확인해주세요.');
  process.exit(1);
}

// ─── 모드 판단 ────────────────────────────────────────────────────
// appendMode(배치 누적): 페이지 전체삭제 안 하고 기존 프레임 아래에 이어붙임.
//   data.appendY 가 주어지면 그 Y부터(기존 children 스캔 생략 — 대량 배치에서 빠름).
// 하나라도 figmaId 가 있으면 "부분 업로드" 모드 → 전체 삭제 안 함
const appendMode = data.appendMode === true;
const isPartialUpload = appendMode || sections.some(s => s.figmaId);

if (!isPartialUpload) {
  // 전체 업로드: 기존 페이지 프레임 전체 삭제
  console.log('🗑  기존 노드 정리 중...');
  const pageChildren = pingResult?.children || [];
  let deletedCount = 0;
  for (const child of pageChildren) {
    run('delete_node', { nodeId: child.id });
    deletedCount++;
  }
  if (deletedCount > 0) console.log(`   → ${deletedCount}개 삭제됨\n`);
} else {
  // 부분 업로드: 업데이트 대상 섹션 프레임만 삭제
  console.log('🔄 업데이트 대상 섹션 정리 중...');
  let deletedCount = 0;
  for (const section of sections) {
    if (section.figmaId) {
      run('delete_node', { nodeId: section.figmaId });
      deletedCount++;
      console.log(`   → 삭제: ${section.name} (${section.figmaId})`);
    }
  }
  if (deletedCount > 0) console.log(`   → ${deletedCount}개 삭제됨\n`);
}

// ─── 신규 섹션 추가 위치 계산 (부분 업로드 시) ──────────────────
let appendY = 0;
if (typeof data.appendY === 'number') {
  // 호출자가 직전 배치 종료 Y를 넘겨줌 → children 스캔 생략(대량 배치 가속)
  appendY = data.appendY;
} else if (isPartialUpload) {
  const docInfo = run('get_document_info', {});
  const children = docInfo?.children || [];
  for (const child of children) {
    const info = run('get_node_info', { nodeId: child.id });
    const bbox = info?.absoluteBoundingBox;
    if (bbox) appendY = Math.max(appendY, bbox.y + bbox.height + sectionGap);
  }
}

// ─── 섹션 렌더링 ─────────────────────────────────────────────────
let currentY = appendY;

for (let si = 0; si < sections.length; si++) {
  const section = sections[si];

  // 업데이트 모드: 저장된 Y 위치에 재생성; 신규: currentY 에 추가
  const sectionY = (isPartialUpload && section.figmaY !== undefined)
    ? section.figmaY
    : currentY;

  console.log(`📦 [${si + 1}/${sections.length}] "${section.name}"  bg:${section.background || '#fff'}  y:${sectionY}`);

  const secFrame = run('create_frame', {
    x: 0, y: sectionY,
    width: canvasWidth, height: 100,
    name: section.name,
  });
  if (!secFrame) {
    currentY += 100 + sectionGap;
    continue;
  }
  run('set_fill_color', { nodeId: secFrame.id, color: hex(section.background || '#ffffff') });
  // 122 섹션 배경 메시 — 칠 5겹(SOLID 평균 + RADIAL 4)으로 갈아 끼움 · 꼴 틀림이면 set_fills 를 안 부르고, 옛 플러그인(set_fills 없음)이면 run 이 null → 둘 다 위 평균색 단색 그대로
  const _mp = section.bgMesh ? meshPaints(section.bgMesh) : null;
  if (section.bgMesh && !_mp) console.log('   ⚠️ 메시 꼴 틀림 → 평균색 단색');
  if (_mp && !run('set_fills', { nodeId: secFrame.id, paints: _mp })) console.log('   ⚠️ 메시 칠 실패(옛 플러그인?) → 평균색 단색');
  // 섹션 배경 이미지(텍스처 등) 있으면 image fill 적용
  if (section.bgImage) {
    const st = section.bgImage.startsWith('data:') ? 'base64' : 'url';
    const src = section.bgImage.startsWith('data:') ? section.bgImage.split(',')[1] : section.bgImage;
    run('set_image_fill', { nodeId: secFrame.id, imageSource: src, sourceType: st, scaleMode: 'FILL' }, { timeout: 20000 });
  }
  else if (section.fillHidden) _hideFills(secFrame.id);   // 217 F7 — 섹션 색만(그림 칠이 색을 갈아 끼운 섹션은 손 0 = 그림 지킴)
  // t3-09 노트 무늬(줄눈·모눈·점모눈) — 블록보다 «먼저» 만들어 맨 아래 층이 된다 · 섹션 프레임이 넘친 부분을 자른다.
  if (section.bgNoteSvg) {
    run('create_node_from_svg', { svg: section.bgNoteSvg, parentId: secFrame.id, x: 0, y: 0 }, { timeout: 15000 });
  }

  let blockY = 0;
  for (const block of section.blocks) {
    /* 떠 있는(오버레이) 벡터 — 보내는 쪽 x·y(섹션 왼위 기준) 자리에 두고 흐름 높이는 안 늘린다(VECTOR-FIGMA-EXPORT-DROPS-SVG-01 · 섹션 밖 드랍 오버레이 벡터).
       ⛔다른 종류의 떠 있는 블럭은 종전대로(흐름) — 그 갈래들이 x 를 어떻게 쓰는지 따로 재야 한다(FIGMA-GENERIC-FLOATING-NOT-READ-01 별건). */
    if (block.floating === true && block.kind === 'vector') {
      renderBlock(block, secFrame.id, Math.round(block.x || 0), Math.round(block.y || 0), Math.max(1, block.width || canvasWidth));
      continue;
    }
    const h = renderBlock(block, secFrame.id, 0, blockY, canvasWidth);
    blockY += h;
  }

  // 186 — 캔버스 섹션 높이와 같게: 아래 여백을 더하고 바닥(min-height)이 더 크면 그 값. 옛 JSON 은 두 칸이 없다(= 0).
  // ⑦ 핀이면 그 높이 그대로 — 넘친 블럭은 섹션 프레임이 자른다(Q13 ⓕ 1차: 섹션 바닥에서만 · 아래패딩 띠까지 넘친 것은 보일 수 있다).
  const secH = section.heightPin > 0 ? section.heightPin : Math.max(blockY + (section.paddingBottom || 0), section.minHeight || 0);
  run('resize_node', { nodeId: secFrame.id, width: canvasWidth, height: secH });
  console.log(`   → 섹션 높이: ${secH}px  ID: ${secFrame.id}\n`);

  // 섹션 매핑 정보 출력 (호출자가 파싱해 node_map 갱신)
  console.log(`SECTION_MAP:${JSON.stringify({ id: section.id, figmaId: secFrame.id, y: sectionY, height: secH, name: section.name })}`);

  // 신규 섹션만 currentY 전진 (업데이트 섹션은 기존 위치 유지)
  if (!isPartialUpload || section.figmaY === undefined) {
    currentY = sectionY + secH + sectionGap;
  }
}

console.log('✅ 완료!');
console.log(`   섹션 ${sections.length}개 처리 완료`);

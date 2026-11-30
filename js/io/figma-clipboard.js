/* figma-clipboard.js — Figma ⌘C 클립보드(text/html)의 «(figma)» 덩어리를 푼다 (141 FIGMA-CLIPBOARD-PASTE-01 ②).
 * 꼴 = fig-kiwi: «fig-kiwi» 8바이트 + u32(LE) 판 + [u32 길이 + 덩이]… · 첫 덩이 = kiwi 스키마 · 둘째 = 그 스키마의 Message.
 *   덩이 압축 = zstd(머리 28 b5 2f fd) 아니면 raw deflate. 같은 길: FigCraft crates/engine/src/cmd/edit/clipboard.rs:79-163.
 * ★kiwi 의 «스키마 → JS 코드 생성» 길은 CSP(unsafe-eval 없음)에 막힌다 → 스키마를 그대로 따라 읽는 해석형 해독기(_readDef).
 * 잠그는 자리: tests/unit/figma-clipboard-decode.test.mjs */
import { ByteBuffer, decodeBinarySchema } from '../../node_modules/kiwi-schema/kiwi-esm.js';
import { Inflate } from '../../node_modules/fflate/esm/browser.js';
import { decompress as zstdDecompress } from '../../node_modules/fzstd/esm/index.mjs';

const MAGIC = 'fig-kiwi';
/* 141 재리뷰 — base64 상한 = 덩이 둘 × MAX_CHUNK_IN(16MB) 의 base64(×4/3) + 여유. 옛 256MB(FigCraft) 는 atob 중 ~600MB 를 잡았다 */
export const MAX_B64 = 48 * 1024 * 1024;

/* «(figma)»…«(/figma)» 자리 — indexOf 두 번(정규식 [\s\S]*? 는 열림만 여럿·닫힘 없음 1MB 에 분 단위 · 141 재리뷰) */
function _figmaSpan(html) {
  if (typeof html !== 'string') return null;
  const a = html.indexOf('(figma)');
  if (a < 0) return null;
  const b = html.indexOf('(/figma)', a + 7);
  return b < 0 ? null : [a + 7, b];
}
/** text/html 에 (figma)…(/figma) 꼴 + 그 안 base64 가 «fig-kiwi»(ZmlnLWtpd2)로 시작하나 (붙여넣기 입구가 쓴다 · 해독은 안 함 · 넷째 리뷰 P3 — 글자만 든 HTML 이 붙여넣기를 먹지 않게) */
export function hasFigmaBlock(html) {
  const sp = _figmaSpan(html);
  if (!sp) return false;
  let i = sp[0];
  while (i < sp[1] && /\s/.test(html[i])) i++;
  return html.startsWith('ZmlnLWtpd2', i);
}

/** text/html → (figma) 바이트 | null */
export function extractFigmaBuffer(html) {
  const sp = _figmaSpan(html);
  if (!sp || sp[1] - sp[0] > MAX_B64 * 2) return null;   // 빈칸 걷기 전 길이도 묶음
  const b64 = html.slice(sp[0], sp[1]).replace(/\s+/g, '');
  if (!b64 || b64.length > MAX_B64) return null;
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch { return null; }
}

/** fig-kiwi 바이트 → { version, chunks:[{codec, bytes}] } (덩이는 아직 압축 상태) · 꼴이 아니면 throw */
export function splitFigKiwi(buf) {
  if (!(buf instanceof Uint8Array) || buf.length < 12) throw new Error('fig-kiwi: 너무 짧음');
  for (let i = 0; i < 8; i++) if (buf[i] !== MAGIC.charCodeAt(i)) throw new Error('fig-kiwi: 표식 아님');
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const version = dv.getUint32(8, true);
  const chunks = [];
  for (let o = 12; o < buf.length;) {
    if (o + 4 > buf.length) throw new Error('fig-kiwi: 덩이 머리 잘림');
    const n = dv.getUint32(o, true); o += 4;
    if (o + n > buf.length) throw new Error('fig-kiwi: 덩이 잘림');
    const bytes = buf.subarray(o, o + n); o += n;
    const zstd = n >= 4 && bytes[0] === 0x28 && bytes[1] === 0xb5 && bytes[2] === 0x2f && bytes[3] === 0xfd;
    chunks.push({ codec: zstd ? 'zstd' : 'deflate', bytes });
  }
  return { version, chunks };
}

/* ── 압축 폭탄 막기(141 보안 ②) — 덩이 하나: 입력 ≤ MAX_CHUNK_IN · 풀린 것 ≤ MAX_CHUNK_OUT (실측 스키마 ~36KB→수백KB · 메시지 수KB) ── */
export const MAX_CHUNK_IN = 16 * 1024 * 1024;
export const MAX_CHUNK_OUT = 64 * 1024 * 1024;
export const MAX_SCHEMA_OUT = 2 * 1024 * 1024;   // 스키마 덩이(실측 78KB) — kiwi decodeBinarySchema 는 값 예산 밖이라 바이트로 묶음(141 셋째 리뷰)
function _inflateCapped(bytes, cap) {
  const parts = []; let total = 0;
  const inf = new Inflate((d) => { total += d.length; if (total > cap) throw new Error('deflate: 상한 넘음'); parts.push(d); });
  const STEP = 4096;   // 한 번에 4KB 씩 — deflate 최대 비 ~1032:1 이라 한 걸음 출력 ≤ ~4MB
  for (let i = 0; i < bytes.length; i += STEP) inf.push(bytes.subarray(i, i + STEP), i + STEP >= bytes.length);
  if (!bytes.length) inf.push(bytes, true);
  const out = new Uint8Array(total); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
/* fzstd 는 프레임 머리를 읽자마자 max(창, 선언 크기) 만큼 잡는다(≤2GB) → 풀기 «전»에 프레임·블럭 머리만 걸어 잰다(RFC 8878 §3.1).
   ★프레임은 정확히 1개(Figma 실측 = 1) — 여러 프레임이면 프레임마다 따로 잡아 합이 상한을 넘는다(141 재리뷰 ①②) · skippable·뒤꼬리 바이트도 거절 */
function _zstdBound(b, cap) {
  if (!(b[0] === 0x28 && b[1] === 0xb5 && b[2] === 0x2f && b[3] === 0xfd)) throw new Error('zstd: 표식');
  const fhd = b[4], ss = (fhd >> 5) & 1, fcf = fhd >> 6, did = fhd & 3, cc = (fhd >> 2) & 1;
  let j = 5, win = 0, out = 0;
  if (!ss) { const wd = b[j++]; const wb = 2 ** (10 + (wd >> 3)); win = wb + (wb / 8) * (wd & 7); }
  j += [0, 1, 2, 4][did];
  const fsb = fcf ? 1 << fcf : ss;
  let fss = 0; for (let k = 0; k < fsb; k++) fss += b[j + k] * 2 ** (8 * k);
  if (fcf === 1) fss += 256;
  j += fsb;
  if (Math.max(win, fss) > cap) throw new Error('zstd: 창/내용 상한 넘음');
  for (;;) {
    if (j + 3 > b.length) throw new Error('zstd: 블럭 잘림');
    const h = b[j] | (b[j + 1] << 8) | (b[j + 2] << 16), last = h & 1, type = (h >> 1) & 3, size = h >>> 3;
    j += 3;
    out += type === 2 ? 128 * 1024 : size;   // 압축 블럭은 최대 128KB 로 풂 · raw/RLE 는 Block_Size 그대로
    j += type === 1 ? 1 : type === 2 || type === 0 ? size : 0;
    if (out > cap) throw new Error('zstd: 출력 상한 넘음');
    if (last) break;
  }
  if (j + (cc ? 4 : 0) !== b.length) throw new Error('zstd: 프레임 1개만');   // skippable·두 번째 프레임·뒤꼬리 거절
  return Math.max(out, fss);
}
function _unpack(c, cap = MAX_CHUNK_OUT) {
  if (c.bytes.length > MAX_CHUNK_IN) throw new Error('덩이 입력 상한 넘음');
  if (c.codec === 'zstd') { _zstdBound(c.bytes, cap); return zstdDecompress(c.bytes); }
  return _inflateCapped(c.bytes, cap);
}

/* 해석형 kiwi 해독 — kiwi-esm.js 코드 생성기가 만드는 코드와 같은 규칙(배열·deprecated·enum 이름·message 필드 번호)
   ★값 예산 VALUE_MAX(141 재리뷰 ⑤) — 빈 메시지 원소는 1바이트라 64MB 가 {} 6400만 개가 된다 · 실측 클립보드는 수천 개
   ★결과·정의 표는 원형 없는 객체(__proto__·constructor 같은 이름이 원형을 바꾸거나 Object 함수로 새지 않게) */
export const VALUE_MAX = 1000000;
function _readValue(bb, type, defs) {
  if (++defs.values > VALUE_MAX) throw new Error('kiwi: 값 예산 넘음');
  switch (type) {
    case 'bool': return !!bb.readByte();
    case 'byte': return bb.readByte();
    case 'int': return bb.readVarInt();
    case 'uint': return bb.readVarUint();
    case 'float': return bb.readVarFloat();
    case 'string': return bb.readString();
    case 'int64': return bb.readVarInt64();
    case 'uint64': return bb.readVarUint64();
  }
  const d = Object.hasOwn(defs.byName, type) ? defs.byName[type] : null;
  if (!d) throw new Error('kiwi: 모르는 꼴 ' + type);
  if (d.kind === 'ENUM') return d.enumNames.get(bb.readVarUint());
  return _readDef(bb, d, defs);
}
function _readField(bb, f, defs, result) {
  if (++defs.values > VALUE_MAX) throw new Error('kiwi: 값 예산 넘음');   // 141 셋째 리뷰 ② — 필드도 센다(빈 배열·byte 배열이 2바이트로 객체 하나)
  let v;
  if (f.isArray) {
    if (f.type === 'byte') v = bb.readByteArray();
    else {
      const n = bb.readVarUint();
      if (n > bb.length - bb._index) throw new Error('kiwi: 배열 길이 > 남은 바이트');   // 141 보안 ③ — 원소마다 ≥1바이트(필드 0 STRUCT 는 _index 가 거절)
      v = Array(n); for (let i = 0; i < n; i++) v[i] = _readValue(bb, f.type, defs);
    }
  } else v = _readValue(bb, f.type, defs);
  if (!f.isDeprecated) result[f.name] = v;
}
function _readDef(bb, d, defs) {
  const result = Object.create(null);
  if (d.kind === 'STRUCT') { for (const f of d.fields) _readField(bb, f, defs, result); return result; }
  for (;;) {
    const id = bb.readVarUint();
    if (id === 0) return result;
    const f = d.byValue.get(id);
    if (!f) throw new Error('kiwi: 잘못된 메시지');
    _readField(bb, f, defs, result);
  }
}
function _index(schema) {
  const byName = Object.create(null);
  for (const d of schema.definitions) {
    byName[d.name] = d;
    if (d.kind === 'ENUM') d.enumNames = new Map(d.fields.map((f) => [f.value, f.name]));
    if (d.kind === 'MESSAGE') d.byValue = new Map(d.fields.map((f) => [f.value, f]));
  }
  /* 141 보안 ③ — 바이트를 안 먹는 STRUCT(필드 0 · 또는 STRUCT 만 거쳐 자기에게 돌아옴)는 배열·재귀로 끝없이 돈다 → 스키마째 거절 */
  const state = Object.create(null);
  const visit = (d) => {
    if (state[d.name] === 1) throw new Error('kiwi: 자기 재귀 STRUCT ' + d.name);
    if (state[d.name] === 2) return;
    state[d.name] = 1;
    if (!d.fields.length) throw new Error('kiwi: 필드 0 STRUCT ' + d.name);
    for (const f of d.fields) { const t = Object.hasOwn(byName, f.type) ? byName[f.type] : null; if (t && t.kind === 'STRUCT' && !f.isArray) visit(t); }
    state[d.name] = 2;
  };
  for (const d of schema.definitions) if (d.kind === 'STRUCT') visit(d);
  return { byName, values: 0 };
}

/** text/html → { version, schema, message } | null (Figma 덩어리가 없거나 깨졌으면 null — 붙여넣기는 원래 길로) */
export function decodeFigmaClipboard(html) {
  const buf = extractFigmaBuffer(html);
  if (!buf) return null;
  try {
    const { version, chunks } = splitFigKiwi(buf);
    if (chunks.length < 2) return null;
    const schema = decodeBinarySchema(_unpack(chunks[0], MAX_SCHEMA_OUT));
    const defs = _index(schema);
    if (!Object.hasOwn(defs.byName, 'Message')) return null;
    const message = _readDef(new ByteBuffer(_unpack(chunks[1])), defs.byName.Message, defs);
    return { version, schema, message };
  } catch { return null; }
}

/* ── 노드 → importFigmaFrames 꼴(frames/children · 절대 x/y 는 섹션(프레임) 기준) ──
 * 맨 위(선택) = clipboardSelectionRegions[].nodes · 없으면 첫 CANVAS 의 자식. 프레임꼴은 저마다 한 섹션 · 낱 레이어는 모두 한 섹션(묶음 상자 기준).
 * 안쪽 프레임·그룹은 펴서 자식만(중첩·오토레이아웃은 잃음 — 가져오기가 줄 묶기로 근사). 그림은 해시뿐이라 빈 그림 칸 + missingImages. */
const _CONTAINERS = new Set(['FRAME', 'GROUP', 'SECTION', 'COMPONENT', 'COMPONENT_SET', 'INSTANCE', 'SYMBOL']);
const _SHAPES = new Set(['RECTANGLE', 'ROUNDED_RECTANGLE', 'ELLIPSE', 'REGULAR_POLYGON', 'STAR']);
const _WEIGHT = { thin: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400, medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900 };
const _gk = (g) => (g ? g.sessionID + ':' + g.localID : '');
const _hex2 = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
const _solid = (n) => {
  const p = (n.fillPaints || []).find((f) => f.type === 'SOLID' && f.visible !== false && f.color);
  return p ? '#' + _hex2(p.color.r) + _hex2(p.color.g) + _hex2(p.color.b) : null;
};
const _hasImage = (n) => (n.fillPaints || []).some((f) => f.type === 'IMAGE' && f.visible !== false);
/* 313 — 도형 칠: 첫 보이는 SOLID/GRADIENT_* 칠 → { fill(#rrggbb), alpha } | { fill(첫 정지점), gradient } | { fill, approx }(고디터에 없는 원뿔·다이아 = 첫 색)
   shortcut: 칠 여러 겹은 첫 것만(_solid 와 같은 «첫 칠») — 겹 칠이 필요하면 fills 배열을 그대로 옮기기 */
const _KIND = { RECTANGLE: 'rectangle', ROUNDED_RECTANGLE: 'rectangle', ELLIPSE: 'ellipse', STAR: 'star', REGULAR_POLYGON: 'polygon' };
const _GRAD = { GRADIENT_LINEAR: 'linear', GRADIENT_RADIAL: 'radial' };
export const STOP_MAX = 16;
const _01 = (v, def) => Math.max(0, Math.min(1, _fin(v, def, 1e6)));
const _r3 = (v) => Math.round(v * 1000) / 1000;
const _hexOf = (c) => '#' + _hex2(_fin(c?.r, 0, 1e6)) + _hex2(_fin(c?.g, 0, 1e6)) + _hex2(_fin(c?.b, 0, 1e6));
/** Figma 칠 변환(노드 0~1 → 그라데이션 공간 · 선 = (0,.5)→(1,.5)) 을 거꾸로 풀어 CSS 각도(0 = 위로 · 90 = 오른쪽) */
function _gradAngle(t, size) {
  const a = _fin(t?.m00, 1, 1e6), b = _fin(t?.m01, 0, 1e6), c = _fin(t?.m02, 0, 1e6), d = _fin(t?.m10, 0, 1e6), e = _fin(t?.m11, 1, 1e6), f = _fin(t?.m12, 0, 1e6);
  const det = a * e - b * d;
  if (!det) return 180;
  const inv = (gx, gy) => { const x = gx - c, y = gy - f; return [(e * x - b * y) / det, (-d * x + a * y) / det]; };
  const [u0, v0] = inv(0, 0.5), [u1, v1] = inv(1, 0.5);
  const W = _fin(size?.x, 1, 100000) || 1, H = _fin(size?.y, 1, 100000) || 1;
  const deg = Math.atan2((v1 - v0) * H, (u1 - u0) * W) * 180 / Math.PI + 90;
  return Math.round(((deg % 360) + 360) % 360);
}
function _shapePaint(n) {
  const p = (n.fillPaints || []).find((f) => f.visible !== false && (f.type === 'SOLID' ? !!f.color : /^GRADIENT_/.test(f.type) && Array.isArray(f.stops) && f.stops.length > 0));
  if (!p) return null;
  const po = _01(p.opacity, 1);
  if (p.type === 'SOLID') return { fill: _hexOf(p.color), alpha: _r3(_01(p.color.a, 1) * po) };
  const stops = p.stops.slice(0, STOP_MAX).map((st) => ({ color: _hexOf(st?.color), offset: _r3(_01(st?.position, 0)), opacity: _r3(_01(st?.color?.a, 1) * po) }));
  const type = Object.hasOwn(_GRAD, p.type) ? _GRAD[p.type] : null;
  if (!type) return { fill: stops[0].color, alpha: 1, approx: true };
  return { fill: stops[0].color, alpha: 1, gradient: { type, angle: type === 'linear' ? _gradAngle(p.transform, n.size) : 0, stops } };
}
/* 141 보안 ① — 노드 값은 남이 만든 바이트다: 숫자 = 유한·범위 · 글꼴 = 허용 문자만(따옴표·<>;() 0) */
const _fin = (v, def, lim = 100000) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= lim ? v : def);
const _fontName = (v) => (typeof v === 'string' && /^[\p{L}\p{N} _-]{1,64}$/u.test(v) ? v : '');
export const LEAF_MAX = 2000;
export const FRAME_MAX = 50;
export const BLOCK_MAX = 5000;   // 붙여넣기 한 번 전체가 같이 쓰는 블럭 예산(넷째 리뷰 P1 — 섹션마다 LEAF_MAX 면 50×2000=10만) · 넘친 수 = blocksDropped   // 한 번 붙여넣기로 넣는 섹션 상한(141 셋째 리뷰 ① — 15만 섹션이 저장돼 열 때마다 먹통) · 넘친 수 = framesDropped   // 섹션 하나에 넣는 자식 상한(그럴듯 ⑴ — 10만이면 가져오기 Math.max(...) 가 RangeError · 화면도 못 씀)
const _pos = (n) => ({ x: _fin(n.transform?.m02, 0), y: _fin(n.transform?.m12, 0) });

function _leaf(n, x, y, acc) {
  if (acc.children.length >= LEAF_MAX) { acc.skipped++; return; }
  if (acc.budget.left <= 0) { acc.budget.dropped++; return; }
  acc.budget.left--;
  const base = { name: n.name || '', x: Math.round(_fin(x, 0)), y: Math.round(_fin(y, 0)), width: Math.round(_fin(n.size?.x, 0)), height: Math.round(_fin(n.size?.y, 0)) };
  if (n.type === 'TEXT') {
    const fs = _fin(n.fontSize, 16, 1000) || 16;
    const lh = n.lineHeight;
    const st = (n.fontName?.style || '').toLowerCase().replace(/[\s_-]|italic/g, '');
    const style = { fontSize: fs, fontWeight: Object.hasOwn(_WEIGHT, st) ? _WEIGHT[st] : 400, color: _solid(n) || '#111111' };
    const ff = _fontName(n.fontName?.family);
    if (ff) style.fontFamily = ff;
    const _TA = { CENTER: 'center', RIGHT: 'right', JUSTIFIED: 'justify' };
    const ta = Object.hasOwn(_TA, n.textAlignHorizontal) ? _TA[n.textAlignHorizontal] : null;
    if (ta) style.textAlign = ta;
    const lhv = _fin(lh?.value, 0, 10000);
    if (lh?.units === 'PERCENT' && lhv) style.lineHeight = lhv / 100;
    else if (lh?.units === 'PIXELS' && lhv) style.lineHeight = +(lhv / fs).toFixed(3);
    const ls = _fin(n.letterSpacing?.value, 0, 100);
    if (n.letterSpacing?.units === 'PIXELS' && ls) style.letterSpacing = ls;
    acc.children.push({ ...base, type: 'TEXT', text: n.textData?.characters || '', style });
  } else if (_SHAPES.has(n.type)) {
    /* 141 ◑ 사각형 칠 SOLID = fill·radius · 313 원·별·다각형 = shape 키 + 칠 alpha·노드 opacity·그라데이션 — 가져오기가 고디터 도형으로(키 없으면 옛 빈 칸) */
    const kind = Object.hasOwn(_KIND, n.type) ? _KIND[n.type] : null, pt = kind && _shapePaint(n);
    if (_hasImage(n)) { acc.missingImages++; acc.children.push({ ...base, type: 'IMAGE' }); }
    else if (pt) {
      const o = { ...base, type: 'RECTANGLE', fill: pt.fill };
      if (kind === 'rectangle') o.radius = _fin(n.cornerRadius, 0, 10000); else o.shape = kind;
      if (kind === 'star') { o.starPoints = Math.min(12, Math.max(3, Math.round(_fin(n.count, 5, 1e6)))); o.starInner = Math.min(95, Math.max(15, Math.round(_fin(n.starInnerScale, 0.382, 1e6) * 100))); }
      if (kind === 'polygon') { o.sides = Math.min(1000, Math.max(3, Math.round(_fin(n.count, 3, 1e6)))); if (o.sides !== 3) acc.approxShapes++; }
      if (pt.alpha < 1) o.fillOpacity = Math.round(pt.alpha * 100) / 100;
      const op = _01(n.opacity, 1); if (op < 1) o.opacity = Math.round(op * 100) / 100;
      if (pt.gradient) o.gradient = pt.gradient;
      if (pt.approx) acc.approxPaints++;
      acc.children.push(o);
    } else acc.children.push({ ...base, type: 'RECTANGLE' });
  } else acc.skipped++;   // shortcut: VECTOR·LINE·BOOLEAN 은 클립보드에 SVG 가 없어 건너뜀 — 벡터 길이 필요하면 vectorData blobs 풀기
}
function _walk(n, ox, oy, kids, acc) {
  if (n.visible === false || acc.seen.has(n)) return;   // 141 재리뷰 ③ — 노드마다 한 번(같은 guid 를 여럿이 가지면 m^d 로 불었다)
  acc.seen.add(n);
  const p = _pos(n), x = ox + p.x, y = oy + p.y;
  if (_CONTAINERS.has(n.type)) { for (const c of kids(n)) _walk(c, x, y, kids, acc); return; }
  _leaf(n, x, y, acc);
}

/** Message → { frames, missingImages, skipped } */
export function figmaClipToFrames(message) {
  const all = message?.nodeChanges || [];
  const byKey = new Map(all.map((n) => [_gk(n.guid), n]));
  const childrenOf = new Map();
  for (const n of all) {
    const pk = _gk(n.parentIndex?.guid);
    if (!pk) continue;
    if (!childrenOf.has(pk)) childrenOf.set(pk, []);
    childrenOf.get(pk).push(n);
  }
  for (const a of childrenOf.values()) a.sort((p, q) => ((p.parentIndex.position || '') < (q.parentIndex.position || '') ? -1 : 1));
  const kids = (n) => childrenOf.get(_gk(n.guid)) || [];
  let roots = (message?.clipboardSelectionRegions || []).flatMap((r) => (r.nodes || []).map((g) => byKey.get(_gk(g)))).filter(Boolean);
  if (!roots.length) { const page = all.find((n) => n.type === 'CANVAS'); roots = page ? kids(page) : []; }
  roots = [...new Set(roots)];   // 141 셋째 리뷰 ① — 같은 뿌리 여러 번 = 한 번

  const out = { frames: [], missingImages: 0, skipped: 0, framesDropped: 0, blocksDropped: 0, approxPaints: 0, approxShapes: 0 };
  const budget = { left: BLOCK_MAX, dropped: 0 };
  const loose = [];
  const seen = new Set();   // 뿌리 전체가 같이 쓴다 — 한 노드는 문서 전체에서 한 번만 걸음
  let frameRoots = 0;
  const looseSlot = roots.some((r) => r.visible !== false && !_CONTAINERS.has(r.type)) ? 1 : 0;
  for (const r of roots) {
    if (r.visible === false) continue;
    if (!_CONTAINERS.has(r.type)) { loose.push(r); continue; }
    if (++frameRoots + looseSlot > FRAME_MAX) { out.framesDropped++; continue; }   // 섹션 수 상한 — 넘친 프레임은 걷지도 않음
    const acc = { children: [], missingImages: 0, skipped: 0, approxPaints: 0, approxShapes: 0, seen, budget };
    for (const c of kids(r)) _walk(c, 0, 0, kids, acc);
    out.frames.push({ name: r.name || 'Figma', width: Math.round(_fin(r.size?.x, 0)) || 860, background: _solid(r) || '#ffffff', children: acc.children });
    out.missingImages += acc.missingImages; out.skipped += acc.skipped; out.approxPaints += acc.approxPaints; out.approxShapes += acc.approxShapes;
  }
  if (loose.length) {
    const x0 = loose.reduce((m, n) => Math.min(m, _pos(n).x), Infinity), y0 = loose.reduce((m, n) => Math.min(m, _pos(n).y), Infinity);
    const x1 = loose.reduce((m, n) => Math.max(m, _pos(n).x + _fin(n.size?.x, 0)), -Infinity);
    const acc = { children: [], missingImages: 0, skipped: 0, approxPaints: 0, approxShapes: 0, seen, budget };
    for (const n of loose) _walk(n, -x0, -y0, kids, acc);
    out.frames.unshift({ name: loose.length === 1 ? (loose[0].name || 'Figma') : 'Figma', width: Math.round(x1 - x0) || 860, background: '#ffffff', children: acc.children });
    out.missingImages += acc.missingImages; out.skipped += acc.skipped; out.approxPaints += acc.approxPaints; out.approxShapes += acc.approxShapes;
  }
  out.blocksDropped = budget.dropped;
  return out;
}

/* ── Worker 해독(141 셋째 리뷰 그럴듯) — fzstd 한 블럭의 큰 match 시퀀스는 출력 버퍼 밖 쓰기를 버리면서도 끝까지 돈다(CPU 상한 없음).
   메인 스레드를 안 막게 Worker 에서 풀고 timeoutMs 넘으면 terminate. CSP worker-src 'self' blob: 안 · 모듈 Worker(같은 폴더 파일). */
export const WORKER_TIMEOUT_MS = 4000;
export function decodeFigmaInWorker(html, { timeoutMs = WORKER_TIMEOUT_MS, WorkerCtor = globalThis.Worker } = {}) {
  return new Promise((resolve, reject) => {
    let w;
    try { w = new WorkerCtor(new URL('./figma-clipboard-worker.js', import.meta.url), { type: 'module' }); } catch (err) { reject(err); return; }
    let t = 0;
    const done = (fn, v) => { clearTimeout(t); try { w.terminate(); } catch {} fn(v); };
    t = setTimeout(() => done(reject, new Error('figma: 시간 넘음')), timeoutMs);
    w.onmessage = (e) => (e.data?.ok ? done(resolve, e.data.out) : done(reject, new Error('figma: 못 읽음')));
    w.onerror = (e) => done(reject, new Error('figma: worker ' + (e?.message || '')));
    w.postMessage({ html });
  });
}

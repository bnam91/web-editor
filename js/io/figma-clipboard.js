/* figma-clipboard.js — Figma ⌘C 클립보드(text/html)의 «(figma)» 덩어리를 푼다 (141 FIGMA-CLIPBOARD-PASTE-01 ②).
 * 꼴 = fig-kiwi: «fig-kiwi» 8바이트 + u32(LE) 판 + [u32 길이 + 덩이]… · 첫 덩이 = kiwi 스키마 · 둘째 = 그 스키마의 Message.
 *   덩이 압축 = zstd(머리 28 b5 2f fd) 아니면 raw deflate. 같은 길: FigCraft crates/engine/src/cmd/edit/clipboard.rs:79-163.
 * ★kiwi 의 «스키마 → JS 코드 생성» 길은 CSP(unsafe-eval 없음)에 막힌다 → 스키마를 그대로 따라 읽는 해석형 해독기(_readDef).
 * 잠그는 자리: tests/unit/figma-clipboard-decode.test.mjs */
import { ByteBuffer, decodeBinarySchema } from '../../node_modules/kiwi-schema/kiwi-esm.js';
import { inflateSync } from '../../node_modules/fflate/esm/browser.js';
import { decompress as zstdDecompress } from '../../node_modules/fzstd/esm/index.mjs';

const MAGIC = 'fig-kiwi';
const MAX_B64 = 256 * 1024 * 1024;   // FigCraft 와 같은 상한

/** text/html → (figma) 바이트 | null */
export function extractFigmaBuffer(html) {
  if (typeof html !== 'string') return null;
  const m = html.match(/\(figma\)([\s\S]*?)\(\/figma\)/);
  if (!m) return null;
  const b64 = m[1].replace(/\s+/g, '');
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

const _unpack = (c) => (c.codec === 'zstd' ? zstdDecompress(c.bytes) : inflateSync(c.bytes));

/* 해석형 kiwi 해독 — kiwi-esm.js 코드 생성기가 만드는 코드와 같은 규칙(배열·deprecated·enum 이름·message 필드 번호) */
function _readValue(bb, type, defs) {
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
  const d = defs.byName[type];
  if (!d) throw new Error('kiwi: 모르는 꼴 ' + type);
  if (d.kind === 'ENUM') return d.enumNames.get(bb.readVarUint());
  return _readDef(bb, d, defs);
}
function _readField(bb, f, defs, result) {
  let v;
  if (f.isArray) {
    if (f.type === 'byte') v = bb.readByteArray();
    else { const n = bb.readVarUint(); v = Array(n); for (let i = 0; i < n; i++) v[i] = _readValue(bb, f.type, defs); }
  } else v = _readValue(bb, f.type, defs);
  if (!f.isDeprecated) result[f.name] = v;
}
function _readDef(bb, d, defs) {
  const result = {};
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
  const byName = {};
  for (const d of schema.definitions) {
    byName[d.name] = d;
    if (d.kind === 'ENUM') d.enumNames = new Map(d.fields.map((f) => [f.value, f.name]));
    if (d.kind === 'MESSAGE') d.byValue = new Map(d.fields.map((f) => [f.value, f]));
  }
  return { byName };
}

/** text/html → { version, schema, message } | null (Figma 덩어리가 없거나 깨졌으면 null — 붙여넣기는 원래 길로) */
export function decodeFigmaClipboard(html) {
  const buf = extractFigmaBuffer(html);
  if (!buf) return null;
  try {
    const { version, chunks } = splitFigKiwi(buf);
    if (chunks.length < 2) return null;
    const schema = decodeBinarySchema(_unpack(chunks[0]));
    const defs = _index(schema);
    if (!defs.byName.Message) return null;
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
const _pos = (n) => ({ x: n.transform?.m02 || 0, y: n.transform?.m12 || 0 });

function _leaf(n, x, y, acc) {
  const base = { name: n.name || '', x: Math.round(x), y: Math.round(y), width: Math.round(n.size?.x || 0), height: Math.round(n.size?.y || 0) };
  if (n.type === 'TEXT') {
    const fs = n.fontSize || 16;
    const lh = n.lineHeight;
    const st = (n.fontName?.style || '').toLowerCase().replace(/[\s_-]|italic/g, '');
    const style = { fontSize: fs, fontWeight: _WEIGHT[st] || 400, color: _solid(n) || '#111111' };
    if (n.fontName?.family) style.fontFamily = n.fontName.family;
    const ta = { CENTER: 'center', RIGHT: 'right', JUSTIFIED: 'justify' }[n.textAlignHorizontal];
    if (ta) style.textAlign = ta;
    if (lh?.units === 'PERCENT' && lh.value) style.lineHeight = lh.value / 100;
    else if (lh?.units === 'PIXELS' && lh.value) style.lineHeight = +(lh.value / fs).toFixed(3);
    if (n.letterSpacing?.units === 'PIXELS' && n.letterSpacing.value) style.letterSpacing = n.letterSpacing.value;
    acc.children.push({ ...base, type: 'TEXT', text: n.textData?.characters || '', style });
  } else if (_SHAPES.has(n.type)) {
    if (_hasImage(n)) { acc.missingImages++; acc.children.push({ ...base, type: 'IMAGE' }); }
    else acc.children.push({ ...base, type: 'RECTANGLE' });
  } else acc.skipped++;   // shortcut: VECTOR·LINE·BOOLEAN 은 클립보드에 SVG 가 없어 건너뜀 — 벡터 길이 필요하면 vectorData blobs 풀기
}
function _walk(n, ox, oy, kids, acc) {
  if (n.visible === false) return;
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

  const out = { frames: [], missingImages: 0, skipped: 0 };
  const loose = [];
  for (const r of roots) {
    if (r.visible === false) continue;
    if (!_CONTAINERS.has(r.type)) { loose.push(r); continue; }
    const acc = { children: [], missingImages: 0, skipped: 0 };
    for (const c of kids(r)) _walk(c, 0, 0, kids, acc);
    out.frames.push({ name: r.name || 'Figma', width: Math.round(r.size?.x || 0) || 860, background: _solid(r) || '#ffffff', children: acc.children });
    out.missingImages += acc.missingImages; out.skipped += acc.skipped;
  }
  if (loose.length) {
    const x0 = Math.min(...loose.map((n) => _pos(n).x)), y0 = Math.min(...loose.map((n) => _pos(n).y));
    const x1 = Math.max(...loose.map((n) => _pos(n).x + (n.size?.x || 0)));
    const acc = { children: [], missingImages: 0, skipped: 0 };
    for (const n of loose) _walk(n, -x0, -y0, kids, acc);
    out.frames.unshift({ name: loose.length === 1 ? (loose[0].name || 'Figma') : 'Figma', width: Math.round(x1 - x0) || 860, background: '#ffffff', children: acc.children });
    out.missingImages += acc.missingImages; out.skipped += acc.skipped;
  }
  return out;
}

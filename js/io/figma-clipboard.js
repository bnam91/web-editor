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
